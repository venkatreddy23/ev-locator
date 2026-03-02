import { FaMoon, FaSun } from "react-icons/fa";

export default function Navbar({ darkMode, setDarkMode }) {
  return (
    <div className="w-full h-20 flex items-center justify-between px-8
    bg-white dark:bg-gray-900
    border-b border-gray-300 dark:border-gray-700
    shadow-md">

      <div className="flex items-center gap-3">
        <span className="text-3xl">⚡</span>
        <h1 className="text-2xl font-bold text-black dark:text-white">
          EV Locator
        </h1>
      </div>

      <button
        onClick={() => setDarkMode(!darkMode)}
        className="flex items-center gap-2 px-4 py-2 rounded-lg
        bg-gray-200 dark:bg-gray-700"
      >
        {darkMode ? (
          <>
            <FaSun className="text-yellow-400" />
            <span className="text-white">Light</span>
          </>
        ) : (
          <>
            <FaMoon className="text-black" />
            <span className="text-black">Dark</span>
          </>
        )}
      </button>
    </div>
  );
}