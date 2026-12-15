import React, { useState } from 'react';
import { FaArrowRight, FaLock, FaNetworkWired, FaGlobeAsia, FaServer } from 'react-icons/fa';
import './ServerNotice.css';

const primary = 'https://giaoban-ttytbinhlong.local/';
const backup = 'https://192.168.1.8:3019/';
export const isInternalSite = () => [primary, backup].some(url => new URL(url).origin === window.location.origin);

export default function ServerNotice({ onUnlock }) {
  const [expanded, setExpanded] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function unlock(event) {
    event.preventDefault();
    if (pending) return;
    const field = event.currentTarget.elements.password;
    setPending(true);
    setError('');
    try {
      const response = await fetch('/api/auth/unlock-notice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: field.value }),
        signal: AbortSignal.timeout(15000),
      });
      if (response.status === 429) {
        setError('Đã vượt quá số lần thử. Vui lòng thử lại sau một phút.');
      } else if ([400, 403].includes(response.status)) {
        setError('Mật khẩu chưa đúng. Vui lòng nhập lại.');
      } else if (response.ok && (await response.json()).unlocked === true) {
        onUnlock();
        return;
      } else {
        throw new Error();
      }
    } catch {
      setError('Không thể xác thực với máy chủ. Vui lòng thử lại.');
    } finally {
      field.value = '';
      setPending(false);
    }
  }

  return (
    <main className="server-notice">
      <article aria-labelledby="notice-title">
        <div className="notice-brand">
          <img src="/logo.png" width="60" height="60" alt="" />
          <div>Sở Y tế Thành phố Đồng Nai<strong>Trung tâm Y tế khu vực Bình Long</strong></div>
        </div>
        <div className="notice-body">
          <div className="notice-label">Thông báo</div>
          <h1 id="notice-title">Thay đổi địa chỉ truy cập<br />Hệ thống báo cáo giao ban</h1>
          <p>Trung tâm Y tế khu vực Bình Long trân trọng thông báo việc chuyển Hệ thống báo cáo giao ban từ Vercel và Aiven về máy chủ nội bộ của Trung tâm.</p>
          <p>Kính đề nghị các khoa, phòng <strong>kết nối mạng nội bộ</strong> và sử dụng địa chỉ chính dưới đây để truy cập hệ thống.</p>
          <a className="notice-primary" href={primary}>
            <FaGlobeAsia aria-hidden="true" />
            <span>Địa chỉ chính<strong>{primary}</strong></span>
            <FaArrowRight aria-hidden="true" />
          </a>
          <a className="notice-backup" href={backup}>
            <FaServer aria-hidden="true" />
            <span>Địa chỉ dự phòng<strong>{backup}</strong></span>
            <FaArrowRight aria-hidden="true" />
          </a>
          <div className="notice-note"><FaNetworkWired aria-hidden="true" />Chỉ dùng địa chỉ dự phòng khi không truy cập được địa chỉ chính.</div>
        </div>
        <div className="notice-admin">
          <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)} disabled={pending}>
            <FaLock aria-hidden="true" /> Đóng thông báo dành cho quản trị viên
          </button>
          {expanded && (
            <form onSubmit={unlock}>
              <label htmlFor="notice-password">Mật khẩu quản trị viên</label>
              <input id="notice-password" name="password" type="password" autoComplete="off" required autoFocus
                readOnly={pending} aria-invalid={!!error} onChange={() => setError('')} />
              <button type="submit" disabled={pending}>{pending ? 'Đang xác thực…' : 'Xác nhận'}</button>
              {error && <span role="alert">{error}</span>}
            </form>
          )}
        </div>
      </article>
    </main>
  );
}
