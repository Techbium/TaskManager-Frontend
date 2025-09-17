import { useState, useEffect } from 'react';
import axios from 'axios';
import './index.css';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'));
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [content, setContent] = useState('');
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState('');

  // Fetch notes on login
  useEffect(() => {
    if (isLoggedIn) {
      const fetchNotes = async () => {
        try {
          const res = await axios.get(`https://taskmanager-ku3i.onrender.com/api/notes`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          });
          setNotes(res.data);
        } catch (err) {
          setError('Failed to load notes');
        }
      };
      fetchNotes();
    }
  }, [isLoggedIn]);

  // Handle login/register
  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const endpoint = isRegister ? 'register' : 'login';
      const res = await axios.post(`https://taskmanager-ku3i.onrender.com/api/${endpoint}`, {
        username,
        password,
      });
      localStorage.setItem('token', res.data.token);
      setIsLoggedIn(true);
      setUsername('');
      setPassword('');
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed');
    }
  };

  // Handle note creation
  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!content) {
      setError('Note content required');
      return;
    }
    try {
      const res = await axios.post(
        `https://taskmanager-ku3i.onrender.com/api/notes`,
        { content },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      setNotes([...notes, res.data]);
      setContent('');
      setError('');
    } catch (err) {
      setError('Failed to add note');
    }
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    setNotes([]);
    setContent('');
    setError('');
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded shadow p-6">
        {isLoggedIn ? (
          <>
            <h2 className="text-xl font-bold mb-4">My Notes</h2>
            <button
              onClick={handleLogout}
              className="mb-4 text-red-500 hover:underline"
            >
              Logout
            </button>
            {error && <p className="text-red-500 mb-4">{error}</p>}
            <form onSubmit={handleAddNote} className="mb-4">
              <textarea
                placeholder="Write a note..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full p-2 border rounded mb-2"
              />
              <button className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600">
                Add Note
              </button>
            </form>
            <div>
              {notes.length === 0 ? (
                <p className="text-gray-500">No notes yet.</p>
              ) : (
                notes.map((note) => (
                  <div key={note.id} className="p-4 mb-2 bg-gray-50 rounded">
                    <p>{note.content}</p>
                  </div>
                ))
              )}
            </div>
          </>
        ) : (
          <>
            <h2 className="text-xl font-bold mb-4">{isRegister ? 'Register' : 'Login'}</h2>
            {error && <p className="text-red-500 mb-4">{error}</p>}
            <form onSubmit={handleAuth}>
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-2 mb-4 border rounded"
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-2 mb-4 border rounded"
                required
              />
              <button className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600">
                {isRegister ? 'Register' : 'Login'}
              </button>
            </form>
            <button
              onClick={() => setIsRegister(!isRegister)}
              className="mt-2 text-blue-500 hover:underline"
            >
              {isRegister ? 'Switch to Login' : 'Switch to Register'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default App;