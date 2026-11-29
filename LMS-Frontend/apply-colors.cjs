const fs = require('fs');
const path = require('path');

const templatesDir = path.join(__dirname, 'src', 'components', 'student-components', 'resume-builder', 'templates');

function processTemplate(file, defaultColor) {
  const filePath = path.join(templatesDir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace default hex with var(--accent-color)
  // We will pass accentColor down to the component and inject it in style.
  
  // E.g., bg-[#1A56DB] -> bg-[var(--accent-color)]
  const bgRegex = new RegExp(`bg-\\[${defaultColor}\\]`, 'g');
  const textRegex = new RegExp(`text-\\[${defaultColor}\\]`, 'g');
  const borderRegex = new RegExp(`border-\\[${defaultColor}\\]`, 'g');
  const fromRegex = new RegExp(`from-\\[${defaultColor}\\]`, 'g');

  content = content.replace(bgRegex, 'bg-[var(--accent-color)]');
  content = content.replace(textRegex, 'text-[var(--accent-color)]');
  content = content.replace(borderRegex, 'border-[var(--accent-color)]');
  content = content.replace(fromRegex, 'from-[var(--accent-color)]');

  // Update props to accept accentColor
  if (!content.includes('accentColor }')) {
    content = content.replace(/({ data, fontFamily })/, '{ data, fontFamily, accentColor }');
  }

  // Update style to define --accent-color
  const styleRegex = /style=\{\{ fontFamily: fontFamily \|\| undefined \}\}/;
  if (styleRegex.test(content)) {
    content = content.replace(
      styleRegex,
      `style={{ fontFamily: fontFamily || undefined, '--accent-color': accentColor || '${defaultColor}' }}`
    );
  }

  fs.writeFileSync(filePath, content);
  console.log('Processed', file);
}

processTemplate('ProfessionalTemplate.jsx', '#1A56DB');
processTemplate('ModernTemplate.jsx', '#9D5CFF');
processTemplate('ExecutiveTemplate.jsx', '#1F2937');
processTemplate('CreativeTemplate.jsx', '#9D5CFF');

// For CreativeTemplate, also replace #6366F1 with a secondary color if needed, but the accent is #9D5CFF so let's leave #6366F1 alone.
