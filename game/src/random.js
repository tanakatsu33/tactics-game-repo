export function tileNoise(x,y,salt=0) {
 const n=Math.sin(x*127.1+y*311.7+salt*74.7)*43758.5453;
 return n-Math.floor(n);
}
