import type { Config } from 'tailwindcss';
const config: Config={content:['./app/**/*.{ts,tsx}','./components/**/*.{ts,tsx}'],theme:{extend:{colors:{cream:'#faf6f1',blush:'#f2ded8',rose:'#ae675f',ink:'#252522',sage:'#788574',gold:'#b8905f'},fontFamily:{sans:['Arial','sans-serif'],serif:['Georgia','serif']}}},plugins:[]};
export default config;
