import React, { useState } from 'react';
import './App.css';
import SignUp from './components/SignUp';
import Login from './components/Login';
import Posts from './components/Posts';

function App() {
  const [token, setToken] = useState(null);

  const handleLogout = () => {
    setToken(null);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Social Media App</h1>
        {token && <button onClick={handleLogout}>Logout</button>}
      </header>
      <main>
        {!token ? (
          <>
            <SignUp />
            <Login setToken={setToken} />
          </>
        ) : (
          <Posts token={token} />
        )}
      </main>
    </div>
  );
}

export default App;
