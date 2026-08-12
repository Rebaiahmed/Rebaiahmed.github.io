/**
 * Render a small subset of Markdown (code, headings, lists, links, emphasis)
 * to HTML styled for the terminal theme. HTML in the source is escaped.
 *
 * @param {string} markdown
 * @returns {string}
 */
export const renderMarkdown = (markdown) => {
  if (!markdown || markdown === 'PLACEHOLDER_README_CONTENT') return ''
  
  let html = markdown
  const codeBlocks = []
  const inlineCodes = []
  
  // Store code blocks temporarily
  html = html.replace(/```[\s\S]*?```/g, (match) => {
    const id = `__CODEBLOCK_${codeBlocks.length}__`
    codeBlocks.push(match)
    return id
  })
  
  // Store inline code temporarily
  html = html.replace(/`[^`]+`/g, (match) => {
    const id = `__INLINECODE_${inlineCodes.length}__`
    inlineCodes.push(match)
    return id
  })
  
  // Escape HTML to prevent XSS
  html = html
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
  
  // Restore and format code blocks
  codeBlocks.forEach((block, idx) => {
    const placeholder = `__CODEBLOCK_${idx}__`
    const code = block.replace(/```/g, '').trim()
    const escaped = code
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
    html = html.replace(placeholder, `<pre class="bg-[#000] border border-green-700 rounded p-3 my-3 overflow-x-auto"><code class="text-green-300 text-xs font-mono whitespace-pre">${escaped}</code></pre>`)
  })
  
  // Restore and format inline code
  inlineCodes.forEach((code, idx) => {
    const placeholder = `__INLINECODE_${idx}__`
    const codeContent = code.replace(/`/g, '')
    const escaped = codeContent
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
    html = html.replace(placeholder, `<code class="bg-[#000] border border-green-800 px-1.5 py-0.5 rounded text-green-300 text-xs font-mono">${escaped}</code>`)
  })
  
  // Headers (process in order from most specific to least)
  html = html.replace(/^### (.*)$/gim, '<h3 class="text-green-200 text-base font-semibold mt-4 mb-2 border-b border-green-800 pb-1">$1</h3>')
  html = html.replace(/^## (.*)$/gim, '<h2 class="text-green-200 text-lg font-semibold mt-5 mb-3 border-b border-green-800 pb-2">$1</h2>')
  html = html.replace(/^# (.*)$/gim, '<h1 class="text-green-200 text-xl font-bold mt-6 mb-4 border-b border-green-700 pb-2">$1</h1>')
  
  // Horizontal rules
  html = html.replace(/^---$/gim, '<hr class="border-green-800 my-4">')
  html = html.replace(/^\*\*\*$/gim, '<hr class="border-green-800 my-4">')
  
  // Checklists (before regular lists)
  html = html.replace(/^[*-] \[x\] (.+)$/gim, '<li class="text-green-300 text-sm ml-4 mb-1"><input type="checkbox" checked disabled class="mr-2">$1</li>')
  html = html.replace(/^[*-] \[ \] (.+)$/gim, '<li class="text-green-300 text-sm ml-4 mb-1"><input type="checkbox" disabled class="mr-2">$1</li>')
  
  // Unordered lists
  html = html.replace(/^[*-] (.+)$/gim, '<li class="text-green-300 text-sm ml-4 mb-1">$1</li>')
  
  // Ordered lists
  html = html.replace(/^\d+\. (.+)$/gim, '<li class="text-green-300 text-sm ml-4 mb-1">$1</li>')
  
  // Wrap consecutive list items in ul/ol tags
  html = html.replace(/(<li[^>]*>.*?<\/li>\n?)+/g, (match) => {
    if (match.includes('checkbox')) {
      return `<ul class="list-none my-2 space-y-1">${match}</ul>`
    }
    return `<ul class="list-disc list-inside my-2 space-y-1">${match}</ul>`
  })
  
  // Links
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-blue-400 hover:text-blue-300 underline">$1</a>')
  
  // Bold (after links to avoid conflicts)
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="text-green-200 font-semibold">$1</strong>')
  html = html.replace(/__(.*?)__/g, '<strong class="text-green-200 font-semibold">$1</strong>')
  
  // Italic (after bold to avoid conflicts)
  html = html.replace(/(?<!\*)\*(?!\*)([^*]+?)(?<!\*)\*(?!\*)/g, '<em class="text-green-300">$1</em>')
  html = html.replace(/(?<!_)_(?!_)([^_]+?)(?<!_)_(?!_)/g, '<em class="text-green-300">$1</em>')
  
  // Process paragraphs - split by double newlines and wrap non-HTML content
  const processed = []
  let currentPara = []

  const flushParagraph = () => {
    if (currentPara.length === 0) return
    const paraText = currentPara.join(' ')
    if (paraText && !paraText.match(/^<[h|u|o|l|p|d|h|r]/)) {
      processed.push(`<p class="text-green-300 text-sm leading-relaxed mb-3">${paraText}</p>`)
    } else {
      processed.push(paraText)
    }
    currentPara = []
  }

  html.split('\n').forEach((rawLine) => {
    const line = rawLine.trim()

    if (!line) {
      flushParagraph()
      return
    }

    if (line.match(/^<[h|u|o|l|p|d|h|r|pre]/)) {
      flushParagraph()
      processed.push(line)
    } else {
      currentPara.push(line)
    }
  })

  flushParagraph()

  html = processed.join('\n')

  // Preserve emojis
  return html.replace(/&amp;#(\d+);/g, '&#$1;')
}
