const MarkdownRenderer = ({ content }) => {
  const escapeHtml = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

  const html = escapeHtml(content)
    .replace(/```([\s\S]*?)```/g, '<pre class="rounded-2xl bg-[#101010] p-4 text-sm text-[#e8f1ff] overflow-x-auto"><code>$1</code></pre>')
    .replace(/`([^`]+)`/g, '<code class="rounded bg-white/10 px-1 py-0.5 text-sm text-[#d7e4ff]">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-white">$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em class="italic text-neutral-300">$1</em>')
    .replace(/(?:\r\n|\r|\n){2,}/g, '</p><p>')
    .replace(/^- \s*(.+)$/gm, '<li>$1</li>')
    .replace(/^(<li>[\s\S]+?<\/li>)(?=(?:\r\n|\r|\n))/gm, '<ul class="ml-5 list-disc text-neutral-300">$1</ul>')
    .replace(/^(#{1,6})\s*(.+)$/gm, (_, level, text) => `<h${level.length} class="mt-6 mb-2 text-white">${text}</h${level.length}>`)
    .replace(/\n/g, '<br />')

  return <div className="prose prose-invert max-w-none text-sm leading-7" dangerouslySetInnerHTML={{ __html: `<p>${html}</p>` }} />
}

export default MarkdownRenderer
