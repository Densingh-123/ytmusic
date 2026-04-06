const fs = require('fs');
const path = require('path');

const dir = 'c:/Users/Densingh/Downloads/projects/ytmusic/src/components/themes';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.jsx'));

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Strip interfaces/types
  content = content.replace(/interface\s+\w+\s*\{[^}]+\}/g, '');
  content = content.replace(/type\s+\w+\s*=[^;]+;/g, '');
  
  // Strip generic types in hooks/refs: useRef<HTMLCanvasElement>(null) -> useRef(null)
  content = content.replace(/useRef<[^>]+>\(([^)]*)\)/g, 'useRef($1)');
  
  // Strip function parameter types: (ctx: CanvasRenderingContext2D) -> (ctx)
  // This is tricky with multiple params. Let's do common ones.
  content = content.replace(/:\s*CanvasRenderingContext2D/g, '');
  content = content.replace(/:\s*number/g, '');
  content = content.replace(/:\s*string/g, '');
  content = content.replace(/:\s*boolean/g, '');
  content = content.replace(/:\s*void/g, '');
  content = content.replace(/:\s*Streak\[\]/g, '');
  content = content.replace(/:\s*Asteroid\[\]/g, '');
  content = content.replace(/:\s*\{[^}]+\}\[\]/g, ''); // Generic object arrays
  
  // Strip '!' non-null assertions: ctx = canvas.getContext('2d')! -> getContext('2d')
  content = content.replace(/!\s*;/g, ';');
  content = content.replace(/!\s*([.),])/g, '$1');

  // Strip 'as' casts: something as Type
  content = content.replace(/\s+as\s+\w+/g, '');

  fs.writeFileSync(filePath, content);
  console.log(`Cleaned ${file}`);
});
