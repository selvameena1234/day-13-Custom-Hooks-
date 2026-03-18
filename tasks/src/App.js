import React, { useState, useEffect, useRef } from "react";

//////////////////// HOOKS ////////////////////

const useCounter = (initial = 0) => {
  const [count, setCount] = useState(initial);
  return {
    count,
    increment: () => setCount(c => c + 1),
    decrement: () => setCount(c => c - 1),
    reset: () => setCount(initial),
  };
};

const useToggle = (initial = false) => {
  const [state, setState] = useState(initial);
  return [state, () => setState(p => !p)];
};

const useLocalStorage = (key, initial) => {
  const [value, setValue] = useState(() => {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : initial;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
};

const useFetch = (url) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!url) return;
    setLoading(true);
    fetch(url)
      .then(res => res.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [url]);

  return { data, loading };
};

const useInput = (initial = "") => {
  const [value, setValue] = useState(initial);
  return { value, onChange: e => setValue(e.target.value) };
};

const useDebounce = (value, delay) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
};

const usePrevious = (value) => {
  const ref = useRef();
  useEffect(() => { ref.current = value; }, [value]);
  return ref.current;
};

const useHover = () => {
  const [hover, setHover] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const enter = () => setHover(true);
    const leave = () => setHover(false);

    node.addEventListener("mouseenter", enter);
    node.addEventListener("mouseleave", leave);

    return () => {
      node.removeEventListener("mouseenter", enter);
      node.removeEventListener("mouseleave", leave);
    };
  }, []);

  return [hover, ref];
};

const useTitle = (title) => {
  useEffect(() => { document.title = title; }, [title]);
};

const useTimeout = (callback, delay) => {
  useEffect(() => {
    const t = setTimeout(callback, delay);
    return () => clearTimeout(t);
  }, [callback, delay]);
};

const useClipboard = () => {
  const copy = (text) => navigator.clipboard.writeText(text);
  return { copy };
};

const useMediaQuery = (query) => {
  const [match, setMatch] = useState(window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const listener = () => setMatch(media.matches);
    media.addListener(listener);
    return () => media.removeListener(listener);
  }, [query]);
  return match;
};

const useOnlineStatus = () => {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    window.addEventListener("online", () => setOnline(true));
    window.addEventListener("offline", () => setOnline(false));
  }, []);
  return online;
};

const useGeolocation = () => {
  const [loc, setLoc] = useState({});
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(pos => {
      setLoc({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
    });
  }, []);
  return loc;
};

const useTheme = () => {
  const [theme, setTheme] = useState("light");
  useEffect(() => {
    document.body.style.background = theme === "dark" ? "#222" : "#fff";
    document.body.style.color = theme === "dark" ? "#fff" : "#000";
  }, [theme]);

  return {
    theme,
    toggleTheme: () =>
      setTheme(t => (t === "light" ? "dark" : "light")),
  };
};

//////////////////// APP ////////////////////

export default function App() {
  const { count, increment, decrement, reset } = useCounter();
  const [isOpen, toggle] = useToggle();

  const [themeValue, setThemeValue] = useLocalStorage("theme", "light");
  const { data, loading } = useFetch("https://jsonplaceholder.typicode.com/todos/1");

  const input = useInput("");
  const debounced = useDebounce(input.value, 500);

  const prev = usePrevious(count);
  const [hovered, hoverRef] = useHover();

  useTitle("Hooks Dashboard");

  useTimeout(() => console.log("Timeout triggered"), 3000);

  const { copy } = useClipboard();
  const isMobile = useMediaQuery("(max-width: 768px)");
  const isOnline = useOnlineStatus();
  const location = useGeolocation();

  const { theme, toggleTheme } = useTheme();

  return (
    <div style={{ padding: 20, fontFamily: "Arial" }}>

      <h1>All Hooks Dashboard</h1>

      {/* Counter */}
      <h2>{count}</h2>
      <button onClick={increment}>+</button>
      <button onClick={decrement}>-</button>
      <button onClick={reset}>Reset</button>
      <p>Previous: {prev}</p>

      <hr />

      {/* Toggle */}
      <button onClick={toggle}>{isOpen ? "Close" : "Open"}</button>

      <hr />

      {/* Input + Debounce */}
      <input {...input} placeholder="Type..." />
      <p>Debounced: {debounced}</p>

      <hr />

      {/* Fetch */}
      <h3>Fetch Data</h3>
      {loading ? "Loading..." : JSON.stringify(data)}

      <hr />

      {/* LocalStorage */}
      <input
        value={themeValue}
        onChange={e => setThemeValue(e.target.value)}
      />

      <hr />

      {/* Hover */}
      <div
        ref={hoverRef}
        style={{ padding: 20, border: "1px solid black" }}
      >
        Hover me
      </div>
      <p>{hovered ? "Hovered" : "Not Hovered"}</p>

      <hr />

      {/* Clipboard */}
      <button onClick={() => copy("Copied Text!")}>
        Copy
      </button>

      <hr />

      {/* Media Query */}
      <p>Mobile: {isMobile ? "Yes" : "No"}</p>

      <hr />

      {/* Online Status */}
      <p>Status: {isOnline ? "Online" : "Offline"}</p>

      <hr />

      {/* Geolocation */}
      <p>Lat: {location.latitude}</p>
      <p>Lng: {location.longitude}</p>

      <hr />

      {/* Theme */}
      <button onClick={toggleTheme}>
        Toggle Theme ({theme})
      </button>

    </div>
  );
}