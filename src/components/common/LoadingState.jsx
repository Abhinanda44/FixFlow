export default function LoadingState({ label = "Loading your workspace…" }) {
  return (
    <div className="loading-state" role="status">
      <span className="loading-spinner" />
      {label}
      <style>{`.loading-state{min-height:170px;display:flex;align-items:center;justify-content:center;gap:10px;color:#77849a;font-size:13px}.loading-spinner{width:18px;height:18px;border:2px solid #dce4f2;border-top-color:#2556d8;border-radius:50%;animation:spin .7s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
