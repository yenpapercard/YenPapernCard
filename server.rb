#!/usr/bin/env ruby
# frozen_string_literal: true

require 'webrick'
require 'json'
require 'openssl'
require 'base64'
require 'securerandom'
require 'open3'
require 'fileutils'
require 'uri'

ROOT = __dir__
DB_PATH = File.join(ROOT, 'db', 'yen.db')
PUBLIC_DIR = File.join(ROOT, 'public')
UPLOADS_DIR = File.join(PUBLIC_DIR, 'uploads')
ENV_PATH = File.join(ROOT, '.env')

FileUtils.mkdir_p(UPLOADS_DIR)
FileUtils.mkdir_p(File.dirname(DB_PATH))

# Tự động khởi tạo database nếu chưa tồn tại (khi deploy trên cloud)
if !File.exist?(DB_PATH)
  init_script = File.join(ROOT, 'db', 'init_db.rb')
  if File.exist?(init_script)
    puts "Database #{DB_PATH} not found. Auto-initializing with seed data..."
    system("ruby #{init_script}")
  end
end

# Load .env
if File.exist?(ENV_PATH)
  File.readlines(ENV_PATH).each do |line|
    line = line.strip
    next if line.empty? || line.start_with?('#')
    k, v = line.split('=', 2)
    ENV[k.strip] ||= v.strip if k && v
  end
end

PORT = (ENV['PORT'] || '3000').to_i
JWT_SECRET = ENV['JWT_SECRET'] || SecureRandom.hex(32)

# SQLite helpers (thread-safe mutex for writes)
DB_MUTEX = Mutex.new

def sql_val(v)
  return 'NULL' if v.nil?
  return v.to_s if v.is_a?(Integer) || v.is_a?(Float)
  "'#{v.to_s.gsub("'", "''")}'"
end

def db_query(sql)
  DB_MUTEX.synchronize do
    stdout, stderr, status = Open3.capture3('sqlite3', '-json', DB_PATH, sql)
    raise "SQLite error: #{stderr}" unless status.success?
    stdout.strip.empty? ? [] : JSON.parse(stdout)
  end
end

def db_exec(sql)
  DB_MUTEX.synchronize do
    stdout, stderr, status = Open3.capture3('sqlite3', DB_PATH, sql)
    raise "SQLite error: #{stderr}" unless status.success?
    stdout
  end
end

def db_insert(sql)
  DB_MUTEX.synchronize do
    full_sql = "#{sql};\nSELECT last_insert_rowid() AS id;"
    stdout, stderr, status = Open3.capture3('sqlite3', '-json', DB_PATH, full_sql)
    raise "SQLite error: #{stderr}" unless status.success?
    rows = JSON.parse(stdout)
    rows.first['id']
  end
end

# Auth helpers
def verify_password(password, stored_hash, salt)
  digest = OpenSSL::PKCS5.pbkdf2_hmac(password.to_s, salt.to_s, 20_000, 32, OpenSSL::Digest::SHA256.new)
  computed = digest.unpack1('H*')
  OpenSSL::HMAC.hexdigest('SHA256', JWT_SECRET, computed) == OpenSSL::HMAC.hexdigest('SHA256', JWT_SECRET, stored_hash)
end

def b64url_encode(data)
  Base64.urlsafe_encode64(data, padding: false)
end

def b64url_decode(str)
  Base64.urlsafe_decode64(str)
end

def generate_jwt(payload)
  header = b64url_encode({ alg: 'HS256', typ: 'JWT' }.to_json)
  body = b64url_encode(payload.merge(exp: Time.now.to_i + 86_400 * 7).to_json)
  sig = b64url_encode(OpenSSL::HMAC.digest('SHA256', JWT_SECRET, "#{header}.#{body}"))
  "#{header}.#{body}.#{sig}"
end

def decode_jwt(token)
  parts = token.to_s.split('.')
  return nil unless parts.length == 3
  header, body, sig = parts
  expected = b64url_encode(OpenSSL::HMAC.digest('SHA256', JWT_SECRET, "#{header}.#{body}"))
  return nil unless sig == expected
  payload = JSON.parse(b64url_decode(body))
  return nil if payload['exp'].to_i < Time.now.to_i
  payload
rescue StandardError
  nil
end

def json_res(res, status, data)
  res.status = status
  res['Content-Type'] = 'application/json; charset=utf-8'
  res['Cache-Control'] = 'no-store'
  res.body = JSON.generate(data)
end

def parse_body(req)
  return {} if req.body.nil? || req.body.strip.empty?
  JSON.parse(req.body)
rescue JSON::ParserError
  {}
end

def current_user(req)
  auth = req['Authorization'] || req['authorization']
  return nil unless auth&.start_with?('Bearer ')
  decode_jwt(auth.sub('Bearer ', '').strip)
end

def require_auth!(req, res)
  user = current_user(req)
  unless user
    json_res(res, 401, { error: 'Vui lòng đăng nhập để truy cập chức năng này.' })
    return nil
  end
  user
end

def require_admin!(req, res)
  user = require_auth!(req, res)
  return nil unless user
  unless user['role'] == 'admin'
    json_res(res, 403, { error: 'Bạn không có quyền quản trị viên để xem dữ liệu kinh doanh riêng tư.' })
    return nil
  end
  user
end

def require_event_owner!(req, res, event_id)
  user = require_auth!(req, res)
  return nil unless user
  rows = db_query("SELECT * FROM events WHERE id = #{event_id.to_i} LIMIT 1;")
  if rows.empty?
    json_res(res, 404, { error: 'Không tìm thấy sự kiện.' })
    return nil
  end
  event = rows.first
  if user['role'] != 'admin' && event['owner_id'].to_i != user['id'].to_i
    json_res(res, 403, { error: 'Bạn không có quyền truy cập dữ liệu của sự kiện này.' })
    return nil
  end
  [user, event]
end

MIME_TYPES = {
  '.html' => 'text/html; charset=utf-8',
  '.css' => 'text/css; charset=utf-8',
  '.js' => 'application/javascript; charset=utf-8',
  '.json' => 'application/json; charset=utf-8',
  '.svg' => 'image/svg+xml',
  '.png' => 'image/png',
  '.jpg' => 'image/jpeg',
  '.jpeg' => 'image/jpeg',
  '.webp' => 'image/webp',
  '.ico' => 'image/x-icon',
  '.webmanifest' => 'application/manifest+json; charset=utf-8'
}.freeze

def serve_static(res, file_path)
  ext = File.extname(file_path).downcase
  res.status = 200
  res['Content-Type'] = MIME_TYPES[ext] || 'application/octet-stream'
  res.body = File.binread(file_path)
end

def compute_event_stats(event, guests)
  total_guests = guests.length
  attending = guests.select { |g| g['rsvp_status'] == 'attending' }
  declined  = guests.select { |g| g['rsvp_status'] == 'declined' }
  pending   = guests.select { |g| g['rsvp_status'] == 'pending' }

  confirmed_attendees = attending.sum { |g| [g['accompanying_count'].to_i, 1].max }
  pending_attendees   = pending.sum { |g| [g['accompanying_count'].to_i, 1].max }
  responded_count     = attending.length + declined.length
  response_rate       = total_guests.positive? ? ((responded_count.to_f / total_guests) * 100).round(1) : 0.0

  max_per_table  = [event['max_per_table'].to_i, 1].max
  reserve_tables = [event['reserve_tables'].to_i, 0].max
  projected_tables = (confirmed_attendees.to_f / max_per_table).ceil
  recommended_tables = projected_tables + reserve_tables
  extra_capacity = (recommended_tables * max_per_table) - confirmed_attendees

  {
    total_guests: total_guests,
    attending_count: attending.length,
    declined_count: declined.length,
    pending_count: pending.length,
    confirmed_attendees: confirmed_attendees,
    pending_attendees: pending_attendees,
    response_rate: response_rate,
    max_per_table: max_per_table,
    reserve_tables: reserve_tables,
    projected_tables: projected_tables,
    recommended_tables: recommended_tables,
    extra_capacity: extra_capacity,
    warning: pending.length.positive? ? "Còn #{pending.length} khách chưa phản hồi (dự kiến thêm ~#{pending_attendees} người). Hãy nhắc lịch trước khi chốt bàn với nhà hàng." : nil
  }
end

server = WEBrick::HTTPServer.new(
  Port: PORT,
  BindAddress: '0.0.0.0',
  Logger: WEBrick::Log.new($stdout, WEBrick::Log::INFO),
  AccessLog: [[$stdout, WEBrick::AccessLog::COMMON_LOG_FORMAT]]
)

server.mount_proc '/' do |req, res|
  path = URI.decode_www_form_component(req.path)
  method = req.request_method

  begin
    if path.start_with?('/api/')
      case [method, path]
      when ['GET', '/api/health']
        json_res(res, 200, { status: 'ok', service: 'YEN Paper & Card API', time: Time.now.iso8601 })

      when ['POST', '/api/auth/login']
        body = parse_body(req)
        email = body['email'].to_s.strip.downcase
        password = body['password'].to_s
        rows = db_query("SELECT * FROM users WHERE lower(email) = #{sql_val(email)} LIMIT 1;")
        user = rows.first
        if user && verify_password(password, user['password_hash'], user['salt'])
          token = generate_jwt({ id: user['id'], email: user['email'], role: user['role'], full_name: user['full_name'] })
          json_res(res, 200, {
            token: token,
            user: { id: user['id'], email: user['email'], role: user['role'], full_name: user['full_name'], phone: user['phone'] }
          })
        else
          json_res(res, 401, { error: 'Email hoặc mật khẩu không chính xác.' })
        end

      when ['GET', '/api/auth/me']
        user = require_auth!(req, res)
        next unless user
        json_res(res, 200, { user: user })

      when ['GET', '/api/branding']
        row = db_query('SELECT * FROM branding_settings WHERE id = 1 LIMIT 1;').first
        json_res(res, 200, row || {})

      when ['GET', '/api/products']
        rows = db_query('SELECT id, slug, name, category, price, cover_image, description, is_active FROM products WHERE is_active = 1 ORDER BY id ASC;')
        json_res(res, 200, { products: rows })

      when ['GET', '/api/templates']
        rows = db_query('SELECT * FROM templates ORDER BY id ASC;')
        json_res(res, 200, { templates: rows })

      when ['POST', '/api/orders']
        body = parse_body(req)
        customer_name  = body['customer_name'].to_s.strip
        customer_phone = body['customer_phone'].to_s.strip
        if customer_name.empty? || customer_phone.empty?
          json_res(res, 400, { error: 'Vui lòng nhập họ tên và số điện thoại liên hệ.' })
          next
        end
        product_slug = body['product_slug'].to_s
        product = db_query("SELECT * FROM products WHERE slug = #{sql_val(product_slug)} LIMIT 1;").first
        package_name = product ? product['name'] : (body['package_name'] || 'Thiệp số Cao cấp')
        total_amount = product ? product['price'].to_i : body['total_amount'].to_i
        referral_code = body['referral_code'].to_s.strip.upcase

        order_id = db_insert(<<~SQL)
          INSERT INTO orders (customer_name, customer_phone, customer_email, product_slug, package_name, design_json, referral_code, total_amount, status)
          VALUES (#{sql_val(customer_name)}, #{sql_val(customer_phone)}, #{sql_val(body['customer_email'].to_s)}, #{sql_val(product_slug)}, #{sql_val(package_name)}, #{sql_val((body['design'] || {}).to_json)}, #{sql_val(referral_code)}, #{total_amount}, 'Mới tiếp nhận')
        SQL

        unless referral_code.empty?
          db_exec("UPDATE b2b_partners SET orders_count = orders_count + 1 WHERE upper(referral_code) = #{sql_val(referral_code)};")
        end

        json_res(res, 201, {
          message: 'Đã tiếp nhận yêu cầu đặt thiệp thành công! Đội ngũ YÊN sẽ liên hệ qua Zalo 0985062006 trong ít phút.',
          order_id: order_id,
          total_amount: total_amount
        })

      when ['POST', '/api/upload']
        body = parse_body(req)
        data_url = body['dataUrl'].to_s
        filename = body['filename'].to_s.gsub(/[^a-zA-Z0-9._-]/, '_')
        if data_url =~ /\Adata:(image\/(png|jpeg|jpg|webp|svg\+xml));base64,(.+)\z/m
          ext_map = { 'png' => '.png', 'jpeg' => '.jpg', 'jpg' => '.jpg', 'webp' => '.webp', 'svg+xml' => '.svg' }
          ext = ext_map[$2] || '.png'
          raw = Base64.decode64($3)
          if raw.bytesize > 4 * 1024 * 1024
            json_res(res, 400, { error: 'Ảnh tải lên tối đa 4MB.' })
            next
          end
          safe_name = "#{Time.now.to_i}_#{SecureRandom.hex(4)}_#{File.basename(filename, '.*')}#{ext}"
          File.binwrite(File.join(UPLOADS_DIR, safe_name), raw)
          json_res(res, 201, { url: "/uploads/#{safe_name}" })
        else
          json_res(res, 400, { error: 'Định dạng ảnh không hợp lệ (hỗ trợ PNG, JPG, WEBP, SVG).' })
        end

      when ['GET', '/api/events']
        user = require_auth!(req, res)
        next unless user
        rows = if user['role'] == 'admin'
                 db_query('SELECT * FROM events ORDER BY id DESC;')
               else
                 db_query("SELECT * FROM events WHERE owner_id = #{user['id'].to_i} ORDER BY id DESC;")
               end
        json_res(res, 200, { events: rows })

      when ['POST', '/api/events']
        user = require_auth!(req, res)
        next unless user
        body = parse_body(req)
        title = body['title'].to_s.strip
        if title.empty?
          json_res(res, 400, { error: 'Vui lòng nhập tên sự kiện.' })
          next
        end
        eid = db_insert(<<~SQL)
          INSERT INTO events (owner_id, title, groom_name, bride_name, event_date, event_time, venue_name, venue_address, maps_url, schedule_json, invitation_text, template_id, custom_color, custom_font, cover_photo, max_per_table, reserve_tables, package_type, is_demo)
          VALUES (#{user['id'].to_i}, #{sql_val(title)}, #{sql_val(body['groom_name'] || 'Chú rể')}, #{sql_val(body['bride_name'] || 'Cô dâu')}, #{sql_val(body['event_date'] || '2026-12-20')}, #{sql_val(body['event_time'] || '18:00')}, #{sql_val(body['venue_name'] || 'Trung tâm Tiệc cưới')}, #{sql_val(body['venue_address'] || 'TP. Hồ Chí Minh')}, #{sql_val(body['maps_url'] || 'https://maps.google.com')}, #{sql_val((body['schedule'] || []).to_json)}, #{sql_val(body['invitation_text'] || 'Trân trọng kính mời Quý khách tới dự buổi tiệc chung vui cùng gia đình chúng tôi.')}, #{(body['template_id'] || 1).to_i}, #{sql_val(body['custom_color'] || '#7D9B76')}, #{sql_val(body['custom_font'] || 'Cormorant Garamond')}, #{sql_val(body['cover_photo'] || '')}, #{(body['max_per_table'] || 10).to_i}, #{(body['reserve_tables'] || 2).to_i}, #{sql_val(body['package_type'] || 'Nâng cao')}, 0)
        SQL
        created = db_query("SELECT * FROM events WHERE id = #{eid} LIMIT 1;").first
        json_res(res, 201, { event: created })

      when ['GET', '/api/admin/finance']
        user = require_admin!(req, res)
        next unless user
        products = db_query('SELECT * FROM products ORDER BY id ASC;')
        fixed_costs = db_query('SELECT * FROM finance_fixed_costs ORDER BY id ASC;')
        capital = db_query('SELECT * FROM finance_capital_allocation ORDER BY id ASC;')
        b2b = db_query('SELECT * FROM b2b_partners ORDER BY id ASC;')
        orders = db_query('SELECT * FROM orders ORDER BY id DESC LIMIT 50;')
        total_monthly_cost = fixed_costs.sum { |c| c['monthly_amount'].to_i }
        total_capital = capital.sum { |c| c['amount'].to_i }
        avg_gross_profit = products.sum { |p| p['gross_profit'].to_i } / [products.length, 1].max
        json_res(res, 200, {
          overview: {
            proposed_capital: total_capital,
            monthly_fixed_cost: total_monthly_cost,
            annual_fixed_cost: total_monthly_cost * 12,
            breakeven_orders_note: 'khoảng 22–25 đơn/tháng',
            avg_gross_profit: avg_gross_profit
          },
          products: products,
          fixed_costs: fixed_costs,
          capital_allocation: capital,
          b2b_partners: b2b,
          orders: orders
        })

      when ['PUT', '/api/admin/branding']
        user = require_admin!(req, res)
        next unless user
        body = parse_body(req)
        db_exec(<<~SQL)
          UPDATE branding_settings
          SET brand_name = #{sql_val(body['brand_name'] || 'YÊN Paper & Card')},
              slogan = #{sql_val(body['slogan'] || 'Lưu giữ khoảnh khắc, gửi trao lời yêu thương.')},
              logo_url = #{sql_val(body['logo_url'] || '/assets/yen-logo.svg')},
              phone = #{sql_val(body['phone'] || '0985062006')},
              zalo_url = #{sql_val(body['zalo_url'] || 'https://zalo.me/0985062006')},
              updated_at = datetime('now')
          WHERE id = 1;
        SQL
        updated = db_query('SELECT * FROM branding_settings WHERE id = 1 LIMIT 1;').first
        json_res(res, 200, { branding: updated })

      when ['POST', '/api/admin/b2b']
        user = require_admin!(req, res)
        next unless user
        body = parse_body(req)
        pid = db_insert(<<~SQL)
          INSERT INTO b2b_partners (partner_name, partner_type, referral_code, contact_phone, orders_count, note)
          VALUES (#{sql_val(body['partner_name'].to_s)}, #{sql_val(body['partner_type'] || 'Wedding Planner')}, #{sql_val(body['referral_code'].to_s.upcase)}, #{sql_val(body['contact_phone'].to_s)}, 0, #{sql_val(body['note'] || 'Theo thỏa thuận hợp đồng')})
        SQL
        row = db_query("SELECT * FROM b2b_partners WHERE id = #{pid} LIMIT 1;").first
        json_res(res, 201, { partner: row })

      else
        # Dynamic routes
        if path =~ %r{\A/api/invite/([^/]+)\z} && method == 'GET'
          token = $1
          guest = db_query("SELECT id, event_id, token, full_name, group_name, rsvp_status, accompanying_count, wish_message, updated_at FROM guests WHERE token = #{sql_val(token)} LIMIT 1;").first
          unless guest
            json_res(res, 404, { error: 'Không tìm thấy thiệp mời cá nhân hóa.' })
            next
          end
          event = db_query("SELECT id, title, groom_name, bride_name, event_date, event_time, venue_name, venue_address, maps_url, schedule_json, invitation_text, template_id, custom_color, custom_font, cover_photo, is_demo FROM events WHERE id = #{guest['event_id'].to_i} LIMIT 1;").first
          json_res(res, 200, { guest: guest, event: event })

        elsif path =~ %r{\A/api/rsvp/([^/]+)\z} && method == 'POST'
          token = $1
          guest = db_query("SELECT * FROM guests WHERE token = #{sql_val(token)} LIMIT 1;").first
          unless guest
            json_res(res, 404, { error: 'Link thiệp mời không hợp lệ.' })
            next
          end
          body = parse_body(req)
          status = body['rsvp_status'].to_s
          unless %w[attending declined].include?(status)
            json_res(res, 400, { error: 'Trạng thái RSVP không hợp lệ.' })
            next
          end
          count = status == 'attending' ? [[body['accompanying_count'].to_i, 1].max, 20].min : 0
          wish  = body['wish_message'].to_s.strip
          db_exec(<<~SQL)
            UPDATE guests
            SET rsvp_status = #{sql_val(status)},
                accompanying_count = #{count},
                wish_message = #{sql_val(wish)},
                updated_at = datetime('now')
            WHERE id = #{guest['id'].to_i};
          SQL
          updated = db_query("SELECT id, event_id, token, full_name, group_name, rsvp_status, accompanying_count, wish_message, updated_at FROM guests WHERE id = #{guest['id'].to_i} LIMIT 1;").first
          json_res(res, 200, { message: 'Đã ghi nhận xác nhận tham dự của Quý khách. Xin chân thành cảm ơn!', guest: updated })

        elsif path =~ %r{\A/api/events/(\d+)/guests\z} && method == 'GET'
          eid = $1.to_i
          _, event = require_event_owner!(req, res, eid)
          next unless event
          guests = db_query("SELECT * FROM guests WHERE event_id = #{eid} ORDER BY id ASC;")
          stats  = compute_event_stats(event, guests)
          json_res(res, 200, { event: event, guests: guests, stats: stats })

        elsif path =~ %r{\A/api/events/(\d+)/guests\z} && method == 'POST'
          eid = $1.to_i
          _, event = require_event_owner!(req, res, eid)
          next unless event
          body = parse_body(req)
          items = body['guests'].is_a?(Array) ? body['guests'] : [body]
          added = []
          items.each do |item|
            name = item['full_name'].to_s.strip
            next if name.empty?
            token = "yen-#{eid}-#{SecureRandom.hex(4)}"
            gid = db_insert(<<~SQL)
              INSERT INTO guests (event_id, token, full_name, group_name, phone, rsvp_status, accompanying_count, note)
              VALUES (#{eid}, #{sql_val(token)}, #{sql_val(name)}, #{sql_val(item['group_name'] || 'Bạn bè')}, #{sql_val(item['phone'].to_s)}, #{sql_val(item['rsvp_status'] || 'pending')}, #{[item['accompanying_count'].to_i, 1].max}, #{sql_val(item['note'].to_s)})
            SQL
            added << db_query("SELECT * FROM guests WHERE id = #{gid} LIMIT 1;").first
          end
          json_res(res, 201, { added: added, count: added.length })

        elsif path =~ %r{\A/api/events/(\d+)/guests/(\d+)\z} && method == 'PUT'
          eid = $1.to_i
          gid = $2.to_i
          _, event = require_event_owner!(req, res, eid)
          next unless event
          body = parse_body(req)
          db_exec(<<~SQL)
            UPDATE guests
            SET full_name = #{sql_val(body['full_name'].to_s)},
                group_name = #{sql_val(body['group_name'] || 'Bạn bè')},
                phone = #{sql_val(body['phone'].to_s)},
                rsvp_status = #{sql_val(body['rsvp_status'] || 'pending')},
                accompanying_count = #{body['accompanying_count'].to_i},
                note = #{sql_val(body['note'].to_s)},
                updated_at = datetime('now')
            WHERE id = #{gid} AND event_id = #{eid};
          SQL
          json_res(res, 200, { ok: true })

        elsif path =~ %r{\A/api/events/(\d+)/guests/(\d+)\z} && method == 'DELETE'
          eid = $1.to_i
          gid = $2.to_i
          _, event = require_event_owner!(req, res, eid)
          next unless event
          db_exec("DELETE FROM guests WHERE id = #{gid} AND event_id = #{eid};")
          json_res(res, 200, { ok: true })

        elsif path =~ %r{\A/api/events/(\d+)/tables\z} && method == 'PUT'
          eid = $1.to_i
          _, event = require_event_owner!(req, res, eid)
          next unless event
          body = parse_body(req)
          max_per = [body['max_per_table'].to_i, 1].max
          reserve = [body['reserve_tables'].to_i, 0].max
          db_exec("UPDATE events SET max_per_table = #{max_per}, reserve_tables = #{reserve} WHERE id = #{eid};")
          updated_event = db_query("SELECT * FROM events WHERE id = #{eid} LIMIT 1;").first
          guests = db_query("SELECT * FROM guests WHERE event_id = #{eid};")
          json_res(res, 200, { event: updated_event, stats: compute_event_stats(updated_event, guests) })

        elsif path =~ %r{\A/api/events/(\d+)/reminders\z} && method == 'GET'
          eid = $1.to_i
          _, event = require_event_owner!(req, res, eid)
          next unless event
          rows = db_query("SELECT * FROM reminders WHERE event_id = #{eid} ORDER BY id ASC;")
          json_res(res, 200, { reminders: rows })

        elsif path =~ %r{\A/api/events/(\d+)/reminders\z} && method == 'POST'
          eid = $1.to_i
          _, event = require_event_owner!(req, res, eid)
          next unless event
          body = parse_body(req)
          timing = %w[2_days 1_day].include?(body['timing']) ? body['timing'] : '2_days'
          channel = ['Zalo ZNS', 'SMS', 'Email'].include?(body['channel']) ? body['channel'] : 'Zalo ZNS'
          rid = db_insert(<<~SQL)
            INSERT INTO reminders (event_id, timing, channel, message_template, integration_status, send_status, sent_at, response_note)
            VALUES (#{eid}, #{sql_val(timing)}, #{sql_val(channel)}, #{sql_val(body['message_template'].to_s)}, 'demo_not_integrated', #{sql_val("Chưa tích hợp API #{channel} (Demo)")}, '', 'Chưa cấu hình API thực tế — không gửi tin nhắn thật')
          SQL
          row = db_query("SELECT * FROM reminders WHERE id = #{rid} LIMIT 1;").first
          json_res(res, 201, { reminder: row })

        elsif path =~ %r{\A/api/events/(\d+)/reminders/(\d+)\z} && method == 'PUT'
          eid = $1.to_i
          rid = $2.to_i
          _, event = require_event_owner!(req, res, eid)
          next unless event
          body = parse_body(req)
          db_exec(<<~SQL)
            UPDATE reminders
            SET message_template = #{sql_val(body['message_template'].to_s)},
                response_note = #{sql_val(body['response_note'].to_s)}
            WHERE id = #{rid} AND event_id = #{eid};
          SQL
          json_res(res, 200, { ok: true })

        elsif path =~ %r{\A/api/events/(\d+)/gifts\z} && method == 'GET'
          eid = $1.to_i
          _, event = require_event_owner!(req, res, eid)
          next unless event
          rows = db_query("SELECT * FROM gifts WHERE event_id = #{eid} ORDER BY id DESC;")
          total_cash = rows.sum { |r| r['cash_amount'].to_i }
          pending_return = rows.count { |r| r['return_status'] == 'pending' }
          json_res(res, 200, { gifts: rows, summary: { total_cash: total_cash, count: rows.length, pending_return: pending_return } })

        elsif path =~ %r{\A/api/events/(\d+)/gifts\z} && method == 'POST'
          eid = $1.to_i
          _, event = require_event_owner!(req, res, eid)
          next unless event
          body = parse_body(req)
          gid = db_insert(<<~SQL)
            INSERT INTO gifts (event_id, guest_name, relationship, cash_amount, gift_description, note, return_occasion, return_remind_date, return_status)
            VALUES (#{eid}, #{sql_val(body['guest_name'].to_s)}, #{sql_val(body['relationship'] || 'Bạn bè')}, #{body['cash_amount'].to_i}, #{sql_val(body['gift_description'].to_s)}, #{sql_val(body['note'].to_s)}, #{sql_val(body['return_occasion'].to_s)}, #{sql_val(body['return_remind_date'].to_s)}, #{sql_val(body['return_status'] == 'completed' ? 'completed' : 'pending')})
          SQL
          row = db_query("SELECT * FROM gifts WHERE id = #{gid} LIMIT 1;").first
          json_res(res, 201, { gift: row })

        elsif path =~ %r{\A/api/events/(\d+)/gifts/(\d+)\z} && method == 'PUT'
          eid = $1.to_i
          gid = $2.to_i
          _, event = require_event_owner!(req, res, eid)
          next unless event
          body = parse_body(req)
          db_exec(<<~SQL)
            UPDATE gifts
            SET guest_name = #{sql_val(body['guest_name'].to_s)},
                relationship = #{sql_val(body['relationship'] || 'Bạn bè')},
                cash_amount = #{body['cash_amount'].to_i},
                gift_description = #{sql_val(body['gift_description'].to_s)},
                note = #{sql_val(body['note'].to_s)},
                return_occasion = #{sql_val(body['return_occasion'].to_s)},
                return_remind_date = #{sql_val(body['return_remind_date'].to_s)},
                return_status = #{sql_val(body['return_status'] == 'completed' ? 'completed' : 'pending')}
            WHERE id = #{gid} AND event_id = #{eid};
          SQL
          json_res(res, 200, { ok: true })

        elsif path =~ %r{\A/api/events/(\d+)/gifts/(\d+)\z} && method == 'DELETE'
          eid = $1.to_i
          gid = $2.to_i
          _, event = require_event_owner!(req, res, eid)
          next unless event
          db_exec("DELETE FROM gifts WHERE id = #{gid} AND event_id = #{eid};")
          json_res(res, 200, { ok: true })

        elsif path =~ %r{\A/api/events/(\d+)/data\z} && method == 'DELETE'
          eid = $1.to_i
          _, event = require_event_owner!(req, res, eid)
          next unless event
          db_exec("DELETE FROM guests WHERE event_id = #{eid}; DELETE FROM gifts WHERE event_id = #{eid};")
          json_res(res, 200, { ok: true, message: 'Đã xóa toàn bộ dữ liệu khách mời và tiền mừng của sự kiện này.' })

        elsif path =~ %r{\A/api/templates/(\d+)\z} && method == 'PUT'
          tid = $1.to_i
          body = parse_body(req)
          preview_image = body['preview_image'].to_s
          if preview_image.empty?
            json_res(res, 400, { error: 'Vui lòng cung cấp đường dẫn ảnh xem trước.' })
            next
          end
          db_exec(<<~SQL)
            UPDATE templates
            SET preview_image = #{sql_val(preview_image)}
            WHERE id = #{tid};
          SQL
          updated = db_query("SELECT * FROM templates WHERE id = #{tid} LIMIT 1;").first
          json_res(res, 200, { template: updated })

        elsif path =~ %r{\A/api/admin/products/(\d+)\z} && method == 'PUT'
          user = require_admin!(req, res)
          next unless user
          pid = $1.to_i
          body = parse_body(req)
          price = body['price'].to_i
          cost  = body['cost'].to_i
          gross = price - cost
          db_exec(<<~SQL)
            UPDATE products
            SET name = #{sql_val(body['name'].to_s)},
                price = #{price},
                cost = #{cost},
                gross_profit = #{gross},
                cover_image = #{sql_val(body['cover_image'].to_s)},
                description = #{sql_val(body['description'].to_s)}
            WHERE id = #{pid};
          SQL
          updated = db_query("SELECT * FROM products WHERE id = #{pid} LIMIT 1;").first
          json_res(res, 200, { product: updated })

        elsif path =~ %r{\A/api/admin/finance/fixed-cost/(\d+)\z} && method == 'PUT'
          user = require_admin!(req, res)
          next unless user
          cid = $1.to_i
          body = parse_body(req)
          db_exec("UPDATE finance_fixed_costs SET monthly_amount = #{body['monthly_amount'].to_i} WHERE id = #{cid};")
          json_res(res, 200, { ok: true })

        else
          json_res(res, 404, { error: 'Endpoint không tồn tại.' })
        end
      end
    else
      # Static files & SPA fallback
      clean_path = path == '/' ? '/index.html' : path
      candidate = File.expand_path(File.join(PUBLIC_DIR, clean_path))
      if candidate.start_with?(PUBLIC_DIR) && File.file?(candidate)
        serve_static(res, candidate)
      else
        serve_static(res, File.join(PUBLIC_DIR, 'index.html'))
      end
    end
  rescue StandardError => e
    warn "Server error: #{e.message}\n#{e.backtrace.first(5).join("\n")}"
    json_res(res, 500, { error: "Lỗi máy chủ: #{e.message}" })
  end
end

trap('INT') { server.shutdown }
trap('TERM') { server.shutdown }

puts "YÊN Paper & Card server running at http://localhost:#{PORT}"
server.start
