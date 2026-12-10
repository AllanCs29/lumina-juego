import {completeSource,indent,run} from './engine.js?v=1.2.0';
import {lesson,projects} from './route.js?v=1.2.0';
import {isIncrement} from './play.js?v=1.2.0';

export const csvExample='dia,importe\nLunes,35\nMartes,-5\nMiércoles,8\nJueves,60';
export function readCsv(text){
  const all=text.replace(/^\uFEFF/,'').trim().split(/\r?\n/);
  if(all.length>5001)throw Error('El informe interactivo admite hasta 5000 filas.');
  if(all.shift().trim()!=='dia,importe')throw Error('Usa dia,importe como primera línea, en ese orden.');
  const data=[],skipped=[];
  all.forEach((line,i)=>{
    const match=/^("(?:[^"]|"")*"|[^,"]+),\s*(?:"([+-]?\d+)"|([+-]?\d+))\s*$/.exec(line);
    const value=Number(match?.[2]??match?.[3]);
    if(!match||!match[1].replace(/^"|"$/g,'').trim()||Math.abs(value)>1000000)skipped.push(i+2);
    else data.push(value);
  });
  return {data,skipped};
}
export function report(text,source){
  const {data,skipped}=readCsv(text);
  const result=run(source,'py',{datos:data},true,65000);
  if(result.error)throw Error(result.error);
  const csv='concepto,valor\nfilas_validas,'+data.length+'\nfilas_omitidas,'+skipped.length+'\ntotal,'+result.value+'\n';
  return {total:result.value,skipped,rows:data.length,csv};
}
function reportScript(source){
  return 'import csv\nimport sys\nfrom pathlib import Path\n\ndef resumen(datos):\n'+indent(source,4)+'\n\n'+
    'archivo = Path(sys.argv[1] if len(sys.argv) > 1 else "ventas.csv")\n'+
    'datos, omitidas = [], []\n'+
    'with archivo.open(encoding="utf-8-sig", newline="") as entrada:\n'+
    '    filas = csv.reader(entrada)\n'+
    '    if next(filas, None) != ["dia", "importe"]:\n'+
    '        raise ValueError("La cabecera debe ser dia,importe")\n'+
    '    for numero, fila in enumerate(filas, 2):\n'+
    '        try:\n'+
    '            if len(fila) != 2 or not fila[0].strip():\n'+
    '                raise ValueError()\n'+
    '            valor = int(fila[1])\n'+
    '            if abs(valor) > 1000000:\n'+
    '                raise ValueError()\n'+
    '            datos.append(valor)\n'+
    '        except ValueError:\n'+
    '            omitidas.append(numero)\n'+
    'total = resumen(datos)\n'+
    'destino = archivo.with_name(archivo.stem + "_resumen.csv")\n'+
    'copia = 1\n'+
    'while destino.exists():\n'+
    '    copia += 1\n'+
    '    destino = archivo.with_name(f"{archivo.stem}_resumen_{copia}.csv")\n'+
    'with destino.open("x", encoding="utf-8", newline="") as salida:\n'+
    '    tabla = csv.writer(salida)\n'+
    '    tabla.writerows([["concepto", "valor"], ["filas_validas", len(datos)], ["filas_omitidas", len(omitidas)], ["total", total]])\n'+
    'print("Total", total, "· Filas omitidas", omitidas, "· Archivo", destino)\n';
}
function habitPage(name,goal,expression){
  const line=isIncrement(expression)?expression:'veces = veces + 1;';
  const key='lumina.habito.'+goal;
  return '<!doctype html>\n<html lang="es">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n'+
    '<title>Mi hábito · '+name+'</title>\n<style>\n'+
    'body{margin:0;min-height:100svh;display:grid;place-items:center;background:#eef0ff;color:#26244e;font:18px system-ui}\n'+
    'main{text-align:center;background:white;border-radius:28px;padding:32px;width:min(340px,74vw)}\n'+
    'h1{font-size:2rem}output{display:block;font-size:3rem;font-weight:bold}progress{width:100%;accent-color:#5945dd}\n'+
    'button{cursor:pointer;border:0;color:white;background:#5945dd;font:inherit;font-weight:bold;padding:15px;margin:6px;border-radius:20px}\n'+
    '#reiniciar{background:#ecebff;color:#3f3486}\n</style>\n<main>\n<h1>'+name+'</h1>\n'+
    '<output id="marcador" aria-live="polite"></output>\n<progress id="barra" aria-label="Progreso" max="'+goal+'"></progress>\n'+
    '<p id="estado"></p>\n<button id="sumar">Sumar</button><button id="reiniciar">Reiniciar</button>\n</main>\n<script>\n'+
    'const boton = document.querySelector("#sumar");\nconst marcador = document.querySelector("#marcador");\n'+
    'const clave = "'+key+'";\nlet veces = 0;\ntry { veces = Number(localStorage.getItem(clave)) || 0; } catch {}\n'+
    'function actualizar() {\n  marcador.textContent = veces;\n  document.querySelector("#barra").value = veces;\n'+
    '  document.querySelector("#estado").textContent = veces >= '+goal+' ? "¡Meta cumplida!" : "Meta de hoy · '+goal+'";\n'+
    '  try { localStorage.setItem(clave, veces); } catch {}\n}\n'+
    'function sumar() {\n  '+line+'\n  actualizar();\n}\n'+
    'boton.addEventListener("click", sumar);\ndocument.querySelector("#reiniciar").addEventListener("click", () => { veces = 0; actualizar(); });\n'+
    'actualizar();\n</script>\n</html>\n';
}
export function exportProject(solution){
  const {project,lang,source}=solution;
  const file=projects[project].file;
  if(project==='habito'){
    const q=lesson('habito','py',solution.seed).at(-1);
    return {name:file+'.html',text:habitPage(q.title,q.goal,source),type:'text/html'};
  }
  if(project==='reporte')return {name:file+'.py',text:reportScript(source)};
  return {name:lang==='java'?'Main.java':file+(lang==='cpp'?'.cpp':'.py'),text:completeSource({name:solution.fn,...solution})};
}
export function download(file){
  const blob=new Blob([file.text],{type:(file.type||'text/plain')+';charset=utf-8'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download=file.name;document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
