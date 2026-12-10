import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import "./NotFoundPage.css";
export default function NotFoundPage() {
  return (
    <main className="not-found">
      <span>404 · PAGE NOT FOUND</span>
      <h1>That page is out of service.</h1>
      <p>
        The link may have moved. Head back to FixFlow to find your next step.
      </p>
      <Link to="/">
        <ArrowLeft size={15} /> Back to home
      </Link>
    </main>
  );
}
