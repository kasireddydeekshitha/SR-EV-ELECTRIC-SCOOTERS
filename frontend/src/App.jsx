
import Home from "./Home";
import Admin from "./Admin";

function App() {
  const currentPath = window.location.pathname;

  if (currentPath === "/admin") {
    return <Admin />;
  }

  return <Home />;
}

export default App;
