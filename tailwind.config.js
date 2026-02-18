/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#E30613",
        "primary-dark": "#B00010",
        backgroundLight: "#F5F5F5",
        textDark: "#222222",
        textGray: "#666666",
        bannerBg: "#A6D8DE",
        bannerTitle: "#1F4E79",
      },
    },
  },
  plugins: [],
};
