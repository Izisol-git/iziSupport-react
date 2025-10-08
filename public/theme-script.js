// (() => {
//     try {
//       const storedTheme = localStorage.getItem("theme");
//       const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  
//       const theme = storedTheme ? storedTheme : (prefersDark ? "dark" : "light");
  
//       if (theme === "dark") {
//         document.documentElement.classList.add("dark");
//         document.body.classList.add("dark");
//       } else {
//         document.documentElement.classList.remove("dark");
//         document.body.classList.remove("dark");
//       }
//     } catch (error) {
//       // Xatolikni e'tiborsiz qoldiring
//     }
//   })();
  