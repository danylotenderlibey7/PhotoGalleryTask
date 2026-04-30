type FullImageModalProps = {
  fullImageUrl: string | null;
  onClose: () => void;
};

function FullImageModal({ fullImageUrl, onClose }: FullImageModalProps) {
  if (!fullImageUrl) {
    return null;
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(event) => event.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          <i className="bi bi-x-lg"></i>
        </button>

        <img src={fullImageUrl} alt="Full size" />
      </div>
    </div>
  );
}

export default FullImageModal;