import React, { useEffect, useRef } from 'react';
import { FaArrowRight, FaNetworkWired, FaTimes } from 'react-icons/fa';
import './ServerNotice.css';

const primary = 'https://giaoban-ttytbinhlong.local/';
const backup = 'https://192.168.1.8:3019/';

export default function ServerNotice() {
  const dialog = useRef(null);
  const internal = [primary, backup].some(url => new URL(url).origin === window.location.origin);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    return () => element.close();
  }, []);

  if (internal) return null;

  return (
    <dialog ref={dialog} className="server-notice" aria-labelledby="server-notice-title"
      aria-describedby="server-notice-message" onKeyDown={event => event.stopPropagation()}>
      <div className="server-notice__heading">
        <img src="/logo.png" width="48" height="48" alt="" />
        <div>
          <strong>Trung tâm Y tế khu vực Bình Long</strong>
          <span>Hệ thống báo cáo giao ban</span>
        </div>
        <button type="button" aria-label="Đóng thông báo" onClick={() => dialog.current.close()}>
          <FaTimes aria-hidden="true" />
        </button>
      </div>
      <div className="server-notice__body">
        <h2 id="server-notice-title">Thông báo chuyển đổi máy chủ</h2>
        <p id="server-notice-message">Trung tâm Y tế khu vực Bình Long trân trọng thông báo chuyển Hệ thống báo cáo giao ban từ Vercel và Aiven về máy chủ nội bộ của Trung tâm.</p>
        <p>Kính đề nghị các khoa, phòng kết nối mạng nội bộ của Trung tâm và lưu địa chỉ chính dưới đây để truy cập hệ thống.</p>
        <a className="server-notice__primary" href={primary}>
          <span>Địa chỉ chính<strong>{primary}</strong></span>
          <FaArrowRight aria-hidden="true" />
        </a>
        <a className="server-notice__backup" href={backup}>
          <span>Địa chỉ dự phòng<strong>{backup}</strong></span>
          <FaArrowRight aria-hidden="true" />
        </a>
        <p className="server-notice__note"><FaNetworkWired aria-hidden="true" />Chỉ sử dụng địa chỉ dự phòng khi không truy cập được địa chỉ chính.</p>
      </div>
    </dialog>
  );
}
