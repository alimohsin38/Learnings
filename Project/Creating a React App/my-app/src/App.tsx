import React, { createContext, useCallback, useContext, useState, useMemo, useEffect, Profiler } from 'react';
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'
import ReactCURD from './ReactCURD'
import { useAuth0 } from "@auth0/auth0-react";

const heroImg = reactLogo;

type complexObject = {
  kind: string;
}
const Context = createContext<complexObject | null>(null);
const useGetComplexObject = () => {
  const object = useContext(Context);
  if (!object) {
    throw new Error('useGetComplexObject must be used within a Context.Provider');
  }
  return object;
}


type Theme = 'light' | 'dark' | 'system';
const ThemeContext = createContext<Theme>('system');
const useGetTheme = () => useContext(ThemeContext);


function MyComponent() {
  const theme = useGetTheme();
  return <div>Current theme: {theme}</div>;
}

function MyComponentWithComplexObject() {
  const object = useGetComplexObject();
  return <div>Complex object kind: {object.kind}</div>;
}


const User = React.memo(({ name }) => {
  console.log("User rendered");

  return <h1>{name}</h1>;
});


function App() {
  const [count, setCount] = useState(0);
  const [theme, setTheme] = useState<Theme>('light');
  const object = useMemo<complexObject>(() => ({ kind: 'complex' }), []);
  const {
    isLoading, // Loading state, the SDK needs to reach Auth0 on load
    isAuthenticated,
    error,
    loginWithRedirect: login, // Starts the login flow
    logout: auth0Logout, // Starts the logout flow
    user, // User profile
  } = useAuth0();




  const signup = () =>
    login({ authorizationParams: { screen_hint: "login" } });

  const logout = () =>
    auth0Logout({ logoutParams: { returnTo: window.location.origin } });

  // if (isLoading) return "Loading...";




  const handleThemeChange = useCallback(() => {
    setTheme((prevTheme) => {
      if (prevTheme === 'light') return 'dark';
      if (prevTheme === 'dark') return 'system';
      return 'light';
    });
  }, []);


  const [search, setSearch] = useState("");

  useEffect(() => {

    const timer = setTimeout(() => {
      if (search) {
        console.log("API Call:", search);
      }
    }, 500);

    return () => {
      clearTimeout(timer);
    };
  }, [search]);


  const [users, setUsers] = useState([
    { id: 1, name: "Mohsin", email: "mohsin@gmail.com" },
    { id: 2, name: "Ali", email: "ali@gmail.com" }
  ]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [editId, setEditId] = useState(null);

  // CREATE
  const addUser = () => {
    console.log({
      isLoading,
      isAuthenticated,
      error,
      loginWithRedirect: login,
      logout: auth0Logout,
      user
    });
    
    if (!name || !email) return;

    const newUser = {
      id: Date.now(),
      name,
      email
    };

    setUsers([...users, newUser]);

    setName("");
    setEmail("");

    
    logout();
  };

  // DELETE
  const deleteUser = (id) => {
    setUsers(users.filter((user) => user.id !== id));
  };

  // EDIT
  const editUser = (user) => {
    setEditId(user.id);
    setName(user.name);
    setEmail(user.email);
  };

  // UPDATE
  const updateUser = () => {
    setUsers(
      users.map((user) =>
        user.id === editId
          ? { ...user, name, email }
          : user
      )
    );

    setEditId(null);
    setName("");
    setEmail("");
  };


  function onRender(...args) {
    console.log("Profiler onRender called with args:", args);
    // Aggregate or log render timings...
  }



  return (
    <div style={{ backgroundColor: theme === 'dark' ? '#333' : theme === 'light' ? '#fff' : '#541dc3', color: theme === 'dark' ? '#fff' : theme === 'light' ? '#000' : '#eb0707' }}>


      <button onClick={() => {
        setCount(count + 1);
        signup();
        }}>
        {count}
      </button>
      <User name="Mohsin" />


      <div style={{ padding: 20 }}>
        <h2>React CRUD</h2>

        <input
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {editId ? (
          <button onClick={updateUser}>Update</button>
        ) : (
          <button onClick={addUser}>Add</button>
        )}

        <hr />

        {users.map((user) => (
          <div
            key={user.id}
            style={{
              display: "flex",
              gap: 20,
              marginBottom: 10
            }}
          >
            <span>{user.name}</span>

            <span>{user.email}</span>

            <button onClick={() => editUser(user)}>
              Edit
            </button>

            <button onClick={() => deleteUser(user.id)}>
              Delete
            </button>
          </div>
        ))}
      </div>


      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search..."
      />


      <ThemeContext value={theme}>
        <MyComponent />
      </ThemeContext>
      <button type="button" onClick={handleThemeChange}>
        Toggle theme
      </button>

      <Context value={object}>
        <MyComponentWithComplexObject />
      </Context>

      <section id="center">
        <div className="hero">
          <img src={heroImg} className="base" width="170" height="179" alt="" />
          <img src={reactLogo} className="framework" alt="React logo" />
          <img src={viteLogo} className="vite" alt="Vite logo" />
        </div>
        <div>
          <h1>Get started</h1>
          <p>
            Edit <code>src/App.tsx</code> and save to test <code>HMR</code>
          </p>
        </div>
        <button
          type="button"
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button>
      </section>

      <div className="ticks"></div>

      <section id="next-steps">
        <div id="docs">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#documentation-icon"></use>
          </svg>
          <h2>Documentation</h2>
          <p>Your questions, answered</p>
          <ul>
            <li>
              <a href="https://vite.dev/" target="_blank">
                <img className="logo" src={viteLogo} alt="" />
                Explore Vite
              </a>
            </li>
            <li>
              <a href="https://react.dev/" target="_blank">
                <img className="button-icon" src={reactLogo} alt="" />
                Learn more
              </a>
            </li>
          </ul>
        </div>
        <div id="social">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#social-icon"></use>
          </svg>
          <h2>Connect with us</h2>
          <p>Join the Vite community</p>
          <ul>
            <li>
              <a href="https://github.com/vitejs/vite" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#github-icon"></use>
                </svg>
                GitHub
              </a>
            </li>
            <li>
              <a href="https://chat.vite.dev/" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#discord-icon"></use>
                </svg>
                Discord
              </a>
            </li>
            <li>
              <a href="https://x.com/vite_js" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#x-icon"></use>
                </svg>
                X.com
              </a>
            </li>
            <li>
              <a href="https://bsky.app/profile/vite.dev" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#bluesky-icon"></use>
                </svg>
                Bluesky
              </a>
            </li>
          </ul>
        </div>
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>

      <Profiler id="Sidebar" onRender={onRender}>
        <ReactCURD />
      </Profiler>
    </div>
  )
}
export default App
