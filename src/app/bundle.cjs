// Three.js r170 的 WebGLBindingStates 用遞增的 program.id 索引一般物件。
// 換線後即使已刪除舊鍵，V8 仍可能為高編號配置大量空格。只在打包時
// 給程式鍵加字首，讓讀、寫、刪除使用相同的非數字鍵。保留原 WebGL 釋放流程。
const fs = require('node:fs');
const esbuild = require('esbuild');

const bindings = {
  name: 'webgl-program-keys',
  setup(build) {
    let applied = false;
    const check = '請核對 Three.js WebGLBindingStates 的索引與釋放邏輯';
    build.onLoad({filter: /[\\/]three[\\/]build[\\/]three\.module\.js$/}, ({path}) => {
      const source = fs.readFileSync(path, 'utf8');
      const start = source.indexOf('function WebGLBindingStates(');
      const end = source.indexOf('\nfunction ', start + 1);
      const body = source.slice(start, end);
      const key = 'programMap[ program.id ]';
      // getBindingState 中兩處、releaseStatesOfProgram 中三處。走訪時已是完整鍵。
      if (start < 0 || end < 0 || body.split(key).length !== 6) throw new Error(check);
      const fixed = body.replaceAll(key, "programMap[ 'p' + program.id ]");
      applied = true;
      return {contents: source.slice(0, start) + fixed + source.slice(end), loader: 'js'};
    });
    build.onEnd(result => {
      if (!applied && !result.errors.length) return {errors: [{text: check}]};
    });
  }
};

esbuild.build({
  entryPoints: ['hyb.js'], outfile: 'hyb.min.js', bundle: true,
  minify: !process.env.DBG, format: 'iife', plugins: [bindings], logLevel: 'error'
}).catch(() => { process.exitCode = 1; });
