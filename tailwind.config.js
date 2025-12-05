/** @type {import('tailwindcss').Config} */
export default {
    darkMode: "class",
    content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
    theme: {
        extend: {
            fontFamily: {
                sans: ["Poppins", "sans-serif"],
            },
            colors: {
                // blue: "var(--color-blue)",
                // yellow: "var(--color-yellow)",
                // black: "var(--color-black)",
                // green: "var(--color-green)",
                // red: "var(--color-red)",
                // orange: "var(--color-orange)",
                // cyan: "var(--color-cyan)",
                // dark: "var(--color-dark)",
                // light: "var(--color-light)",
                // dark1: "var(--color-dark1)",
                // dark2: "var(--color-dark2)",
                // gray1: "var(--color-gray1)",
                // gray2: "var(--color-gray2)",
                // gray3: "var(--color-gray3)",
                // gray4: "var(--color-gray4)",
                // primary: "var(--color-primary)",
                'whatsapp-green': '#25D366',
                'whatsapp-blue': '#0084FF',
                'bgDark': '#212121',
                'bgDarkTwo': '#303030',
            },
            screens: {
                w1500 : '1500px'
            }
        },
        animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
    plugins: [
        require('tailwind-scrollbar-hide')
    ],
};
