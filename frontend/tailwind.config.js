/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                gold: {
                    light: '#dfc26c',
                    DEFAULT: '#d4af37',
                    dark: '#b8860b',
                },
                obsidian: '#0f0f11',
                marble: {
                    light: '#ffffff',
                    DEFAULT: '#f8f9fa',
                    dark: '#e5e7eb',
                }
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                serif: ['Playfair Display', 'serif'],
            },
            boxShadow: {
                'brutal-gold': '4px 4px 0px 0px #d4af37',
                'brutal-black': '4px 4px 0px 0px #0f0f11',
                'brutal-gold-lg': '8px 8px 0px 0px #d4af37',
                'brutal-black-lg': '8px 8px 0px 0px #0f0f11',
                'subtle': '0 4px 20px rgba(0, 0, 0, 0.05)',
            },
            backgroundImage: {
                'noise': "url('data:image/svg+xml,%3Csvg viewBox=\"0 0 200 200\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cfilter id=\"noiseFilter\"%3E%3CfeTurbulence type=\"fractalNoise\" baseFrequency=\"0.85\" numOctaves=\"3\" stitchTiles=\"stitch\"/%3E%3C/filter%3E%3Crect width=\"100%25\" height=\"100%25\" filter=\"url(%23noiseFilter)\"/%3E%3C/svg%3E')",
            }
        },
    },
    plugins: [],
}
