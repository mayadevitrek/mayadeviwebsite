// Small WebGL2 depth mesh. Static imagery remains behind it on unsupported devices.
export function depth(el: HTMLElement) {
  const container = el.querySelector<HTMLElement>(".landscape")!;
  const image = container.querySelector("img")!;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true });
  if (!gl) return;
  const program = gl.createProgram()!;
  function compile(type: number, source: string) {
    const shader = gl!.createShader(type)!;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    gl!.attachShader(program, shader);
    gl!.deleteShader(shader);
  }
  compile(
    gl.VERTEX_SHADER,
    `#version 300 es
 out vec2 uv;
 uniform vec2 eye;
 void main(){
 int corner=int[](0,1,2,2,1,3)[gl_VertexID%6];
 int cell=gl_VertexID/6;
 uv=vec2(cell%96+corner%2,cell/96+corner/2)/vec2(96.,54.);
 float foreground=smoothstep(.45,.86,uv.y+.18*uv.x);
 float z=.02+.19*foreground+.04*sin(uv.x*8.)*foreground;
 float w=1.-z;
 gl_Position=vec4((uv*vec2(2.,-2.)+vec2(-1.,1.))*w+eye*z,-z,w);
 }`,
  );
  compile(
    gl.FRAGMENT_SHADER,
    `#version 300 es
 precision highp float;
 in vec2 uv; out vec4 pixel;
 uniform sampler2D photo;
 void main(){ pixel=texture(photo,uv); }`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const eye = gl.getUniformLocation(program, "eye");
  let x = 0,
    y = 0,
    frame = 0,
    disposed = false;
  const draw = () => {
    frame = 0;
    gl.uniform2f(eye, x, y);
    gl.drawArrays(gl.TRIANGLES, 0, 96 * 54 * 6);
  };
  const move = (e: PointerEvent) => {
    x = (e.clientX / innerWidth - 0.5) * 0.04;
    y = (0.5 - e.clientY / innerHeight) * 0.035;
    if (!frame) frame = requestAnimationFrame(draw);
  };
  image
    .decode()
    .then(() => {
      if (disposed) return;
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      draw();
      container.append(canvas);
      el.addEventListener("pointermove", move);
    })
    .catch(() => {});
  canvas.addEventListener("webglcontextlost", () => canvas.remove());
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    el.removeEventListener("pointermove", move);
    canvas.remove();
    gl.deleteTexture(tex);
    gl.deleteProgram(program);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}
