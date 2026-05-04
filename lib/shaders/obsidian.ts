// OBSIDIAN ORB · fluid sphere shader
// Hero centerpiece · Awwwards Tier-S signature move
// Uses 4D simplex noise + iridescent rim · reactive to mouse + scroll

// ═════════════════════════════════════════════════════════════
// VERTEX
// ═════════════════════════════════════════════════════════════
const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;
  uniform float uMorphAmount;

  varying vec3 vNormal;
  varying vec3 vPosition;
  varying float vDisplacement;
  varying vec2 vUv;

  // 4D simplex noise (Ashima)
  vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
  float permute(float x){return floor(mod(((x*34.0)+1.0)*x, 289.0));}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}
  float taylorInvSqrt(float r){return 1.79284291400159 - 0.85373472095314 * r;}

  vec4 grad4(float j, vec4 ip){
    const vec4 ones = vec4(1.0, 1.0, 1.0, -1.0);
    vec4 p,s;
    p.xyz = floor( fract (vec3(j) * ip.xyz) * 7.0) * ip.z - 1.0;
    p.w = 1.5 - dot(abs(p.xyz), ones.xyz);
    s = vec4(lessThan(p, vec4(0.0)));
    p.xyz = p.xyz + (s.xyz*2.0 - 1.0) * s.www;
    return p;
  }

  float snoise(vec4 v){
    const vec2  C = vec2( 0.138196601125010504, 0.309016994374947451);
    vec4 i  = floor(v + dot(v, C.yyyy) );
    vec4 x0 = v -   i + dot(i, C.xxxx);
    vec4 i0;
    vec3 isX = step( x0.yzw, x0.xxx );
    vec3 isYZ = step( x0.zww, x0.yyz );
    i0.x = isX.x + isX.y + isX.z;
    i0.yzw = 1.0 - isX;
    i0.y += isYZ.x + isYZ.y;
    i0.zw += 1.0 - isYZ.xy;
    i0.z += isYZ.z;
    i0.w += 1.0 - isYZ.z;
    vec4 i3 = clamp( i0, 0.0, 1.0 );
    vec4 i2 = clamp( i0-1.0, 0.0, 1.0 );
    vec4 i1 = clamp( i0-2.0, 0.0, 1.0 );
    vec4 x1 = x0 - i1 + 1.0 * C.xxxx;
    vec4 x2 = x0 - i2 + 2.0 * C.xxxx;
    vec4 x3 = x0 - i3 + 3.0 * C.xxxx;
    vec4 x4 = x0 - 1.0 + 4.0 * C.xxxx;
    i = mod(i, 289.0);
    float j0 = permute( permute( permute( permute(i.w) + i.z) + i.y) + i.x);
    vec4 j1 = permute( permute( permute( permute (
              i.w + vec4(i1.w, i2.w, i3.w, 1.0 ))
            + i.z + vec4(i1.z, i2.z, i3.z, 1.0 ))
            + i.y + vec4(i1.y, i2.y, i3.y, 1.0 ))
            + i.x + vec4(i1.x, i2.x, i3.x, 1.0 ));
    vec4 ip = vec4(1.0/294.0, 1.0/49.0, 1.0/7.0, 0.0) ;
    vec4 p0 = grad4(j0,   ip);
    vec4 p1 = grad4(j1.x, ip);
    vec4 p2 = grad4(j1.y, ip);
    vec4 p3 = grad4(j1.z, ip);
    vec4 p4 = grad4(j1.w, ip);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;
    p4 *= taylorInvSqrt(dot(p4,p4));
    vec3 m0 = max(0.6 - vec3(dot(x0,x0), dot(x1,x1), dot(x2,x2)), 0.0);
    vec2 m1 = max(0.6 - vec2(dot(x3,x3), dot(x4,x4)            ), 0.0);
    m0 = m0 * m0;
    m1 = m1 * m1;
    return 49.0 * ( dot(m0*m0, vec3( dot( p0, x0 ), dot( p1, x1 ), dot( p2, x2 )))
                  + dot(m1*m1, vec2( dot( p3, x3 ), dot( p4, x4 ) ) ) ) ;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Mouse rotation drift
    float mouseRotY = uMouse.x * 0.6;
    float mouseRotX = uMouse.y * 0.4;
    mat3 rotY = mat3(cos(mouseRotY), 0, sin(mouseRotY), 0, 1, 0, -sin(mouseRotY), 0, cos(mouseRotY));
    mat3 rotX = mat3(1, 0, 0, 0, cos(mouseRotX), -sin(mouseRotX), 0, sin(mouseRotX), cos(mouseRotX));
    pos = rotY * rotX * pos;

    // 4D noise displacement · uses time as 4th dimension for organic looping
    float t = uTime * 0.18;
    float n = snoise(vec4(pos * 1.6, t));
    float n2 = snoise(vec4(pos * 3.4 + 12.0, t * 1.4)) * 0.5;
    float n3 = snoise(vec4(pos * 8.2 - 5.0, t * 2.2)) * 0.18;
    float displacement = (n + n2 + n3) * uMorphAmount;

    // Scroll velocity adds extra distortion for "energy" feel
    displacement += uScroll * 0.2;

    pos += normal * displacement;

    vNormal = normalize(normalMatrix * normal);
    vPosition = pos;
    vDisplacement = displacement;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

// ═════════════════════════════════════════════════════════════
// FRAGMENT
// ═════════════════════════════════════════════════════════════
const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorCore;
  uniform vec3 uColorRim;
  uniform vec3 uColorAccent;

  varying vec3 vNormal;
  varying vec3 vPosition;
  varying float vDisplacement;
  varying vec2 vUv;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vPosition);
    float fresnel = pow(1.0 - dot(vNormal, viewDir), 2.5);

    // Iridescence: rim shifts cyan→magenta based on viewing angle and displacement
    float iridShift = sin(fresnel * 6.28 + uTime * 0.2 + vDisplacement * 4.0) * 0.5 + 0.5;
    vec3 iridescent = mix(uColorRim, uColorAccent, iridShift);

    // Core obsidian (deep black with subtle tone variation)
    vec3 core = uColorCore + vec3(0.02, 0.015, 0.025) * (1.0 - fresnel);

    // Composite: core + rim glow + iridescent edge
    vec3 color = mix(core, iridescent, fresnel * 0.85);

    // Subtle inner light from displacement (areas of high displacement glow faintly)
    float innerGlow = smoothstep(0.0, 0.3, abs(vDisplacement));
    color += iridescent * innerGlow * 0.15;

    // Vignette toward outer edge
    float vignette = smoothstep(1.0, 0.4, length(vUv - 0.5) * 1.4);
    color *= mix(0.6, 1.0, vignette);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export { vertexShader, fragmentShader };
