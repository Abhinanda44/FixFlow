import { Link } from "react-router-dom";
import "./Button.css";
export default function Button({
  children,
  variant = "primary",
  size = "md",
  icon: Icon,
  to,
  type = "button",
  disabled = false,
  onClick,
  className = "",
}) {
  const classes = `btn btn-${variant} btn-${size} ${className}`.trim();
  const content = (
    <>
      {Icon && <Icon size={16} strokeWidth={2} />}
      <span>{children}</span>
    </>
  );
  return to ? (
    <Link className={classes} to={to}>
      {content}
    </Link>
  ) : (
    <button
      className={classes}
      type={type}
      disabled={disabled}
      onClick={onClick}
    >
      {content}
    </button>
  );
}
