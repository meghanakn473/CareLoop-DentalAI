import { Link } from 'react-router-dom';
import '../index.css';

export default function Home() {
  return (
    <div className="home-container">
      <h1>🚀 Welcome to <span>CareLoop - DentalAI</span></h1>
      <p>Communication without limits, accessibility without borders.<br />Let's break barriers together! 🌐</p>
      <div className="btn-group">
        <Link to="/signup"><button className="btn signup">👥 Sign Up ✨</button></Link>
        <Link to="/login"><button className="btn login">🔐 Login 🔐</button></Link>
        <button className="btn learn">Learn More 🚀</button>
      </div>
    </div>
  );
}
