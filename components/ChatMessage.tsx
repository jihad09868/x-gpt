import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Message } from '../types';
import { User, Copy, Check, Download, Terminal, Pencil, Eye, X, Maximize2, Monitor, Smartphone, Tablet } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
}

const CodeBlock = ({ language, value }: { language: string, value: string }) => {
  const [code, setCode] = useState(value);
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [deviceView, setDeviceView] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  const isPreviewable = language === 'html' || language === 'svg' || language === 'javascript' || language === 'jsx';

  // Inject CSS to hide scrollbars inside the iframe but keep functionality
  const getCleanCode = (rawCode: string) => {
      const scrollbarHideCSS = `
        <style>
          ::-webkit-scrollbar { width: 0px; background: transparent; display: none; }
          body { -ms-overflow-style: none; scrollbar-width: none; }
        </style>
      `;
      // If HTML, inject into head, else just append
      if (rawCode.includes('<head>')) {
          return rawCode.replace('<head>', '<head>' + scrollbarHideCSS);
      }
      return scrollbarHideCSS + rawCode;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `script.${language || 'txt'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const toggleFullScreen = () => {
      setIsFullScreen(!isFullScreen);
      setDeviceView('desktop');
  };

  const getContainerStyles = () => {
      switch(deviceView) {
          case 'mobile': 
            return 'w-[375px] h-[667px] border-[10px] border-[#1a1a1a] rounded-[30px] shadow-xl';
          case 'tablet': 
            return 'w-[768px] h-[1024px] border-[12px] border-[#1a1a1a] rounded-[24px] shadow-xl';
          default: 
            return 'w-full h-full rounded-none border-none';
      }
  };

  return (
    <>
      {isFullScreen && (
          <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col animate-in fade-in duration-200">
              <div className="flex items-center justify-between p-4 bg-[#1e1e1e] text-white border-b border-white/10 shrink-0">
                  <div className="flex items-center gap-4">
                      <h3 className="font-bold text-sm uppercase tracking-wider text-gray-400">Preview Mode</h3>
                      <div className="flex bg-black/50 rounded-lg p-1 gap-1">
                          <button onClick={() => setDeviceView('desktop')} className={`p-2 rounded ${deviceView === 'desktop' ? 'bg-blue-600' : 'text-gray-400 hover:text-white'}`}><Monitor size={16} /></button>
                          <button onClick={() => setDeviceView('tablet')} className={`p-2 rounded ${deviceView === 'tablet' ? 'bg-blue-600' : 'text-gray-400 hover:text-white'}`}><Tablet size={16} /></button>
                          <button onClick={() => setDeviceView('mobile')} className={`p-2 rounded ${deviceView === 'mobile' ? 'bg-blue-600' : 'text-gray-400 hover:text-white'}`}><Smartphone size={16} /></button>
                      </div>
                  </div>
                  <button onClick={toggleFullScreen} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24} /></button>
              </div>
              
              {/* Preview Canvas */}
              <div className={`flex-1 flex items-center justify-center bg-[#0d0d0d] overflow-hidden ${deviceView === 'desktop' ? 'p-0' : 'p-8'}`}>
                  <div className={`bg-white transition-all duration-300 overflow-hidden relative ${getContainerStyles()}`}>
                    <iframe 
                        srcDoc={getCleanCode(code)} 
                        className="w-full h-full border-none bg-white block" 
                        title="fullscreen-preview" 
                        sandbox="allow-scripts allow-modals allow-forms allow-popups" 
                    />
                  </div>
              </div>
          </div>
      )}

      {/* Code Block Container - Max width fix */}
      <div className="my-6 rounded-lg overflow-hidden border border-gray-800 bg-[#1e1e1e] shadow-2xl w-full max-w-[calc(100vw-4rem)] md:max-w-full">
        <div className="flex flex-wrap items-center justify-between px-4 py-2 bg-[#2d2d2d] text-gray-300 border-b border-black/40 gap-2">
          <div className="flex items-center gap-2">
            <Terminal size={14} className="text-red-500" />
            <span className="text-xs font-mono uppercase font-bold text-gray-400">{language || 'plaintext'}</span>
          </div>
          <div className="flex items-center gap-1">
              {isPreviewable && <button onClick={() => setShowPreview(!showPreview)} className={`flex items-center gap-1 text-xs p-1.5 rounded ${showPreview ? 'bg-red-500/20 text-red-400' : 'hover:bg-white/10'}`}>{showPreview ? <Terminal size={14}/> : <Eye size={14}/>}</button>}
              <button onClick={() => setIsEditing(!isEditing)} className={`flex items-center gap-1 text-xs p-1.5 rounded ${isEditing ? 'bg-blue-500/20 text-blue-400' : 'hover:bg-white/10'}`}>{isEditing ? <Check size={14}/> : <Pencil size={14}/>}</button>
              <button onClick={handleCopy} className="flex items-center gap-1 text-xs hover:text-white p-1.5 rounded hover:bg-white/10">{copied ? <Check size={14} className="text-green-500"/> : <Copy size={14}/>}</button>
              <button onClick={handleDownload} className="flex items-center gap-1 text-xs hover:text-white p-1.5 rounded hover:bg-white/10"><Download size={14} /></button>
          </div>
        </div>

        <div className="relative w-full group/editor">
          {showPreview ? (
              <div className="bg-white relative h-[300px]">
                   <div className="absolute top-2 right-2 z-10">
                        <button onClick={toggleFullScreen} className="bg-black/50 hover:bg-black/80 text-white p-1.5 rounded backdrop-blur-sm"><Maximize2 size={16} /></button>
                   </div>
                  <div className="w-full h-full">
                      {isPreviewable ? (
                          <iframe srcDoc={getCleanCode(code)} className="w-full h-full border-none" title="preview" sandbox="allow-scripts" />
                      ) : (
                          <div className="text-black font-mono text-sm p-4">Preview available for HTML/SVG/JS only.</div>
                      )}
                  </div>
              </div>
          ) : isEditing ? (
              <textarea value={code} onChange={(e) => setCode(e.target.value)} className="w-full h-[300px] bg-[#1e1e1e] text-gray-300 p-4 font-mono text-sm outline-none resize-y" spellCheck={false} />
          ) : (
              <div className="p-4 overflow-x-auto custom-scrollbar bg-[#1e1e1e]">
                  <pre className="text-sm font-mono text-gray-300 leading-relaxed whitespace-pre min-w-0">
                    <code>{code}</code>
                  </pre>
              </div>
          )}
        </div>
      </div>
    </>
  );
};

// Simple Image Modal Component
const ImageModal = ({ src, onClose }: { src: string; onClose: () => void }) => (
    <div className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center p-4 cursor-pointer animate-in fade-in duration-200" onClick={onClose}>
        <img src={src} alt="Full screen" className="max-w-full max-h-full rounded-lg shadow-2xl object-contain" />
        <button className="absolute top-4 right-4 text-white p-2 bg-black/50 rounded-full hover:bg-white/20"><X size={24} /></button>
    </div>
);

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const [msgCopied, setMsgCopied] = useState(false);
  const [zoomImage, setZoomImage] = useState<string | null>(null);

  const copyMessage = () => {
      const cleanText = message.content.replace(/!\[.*?\]\(data:image.*?\)/g, '[Image]');
      navigator.clipboard.writeText(cleanText);
      setMsgCopied(true);
      setTimeout(() => setMsgCopied(false), 2000);
  };

  return (
    <>
    {zoomImage && <ImageModal src={zoomImage} onClose={() => setZoomImage(null)} />}
    
    <div className="w-full py-2 px-2 md:px-4 group">
      <div className={`max-w-4xl mx-auto flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className="flex-shrink-0 flex flex-col relative items-center pt-1 w-8">
          {isUser && (
             <div className="w-8 h-8 rounded-full bg-black dark:bg-white flex items-center justify-center shadow-md">
                 <User size={16} className="text-white dark:text-black"/>
             </div>
          )}
        </div>
        
        {/* Message Bubble */}
        <div className={`relative max-w-[90%] md:max-w-[85%] flex flex-col ${isUser ? 'items-end' : 'items-start'} min-w-0`}>
            <div className={`overflow-hidden rounded-2xl px-4 py-3 shadow-sm w-full ${
                isUser 
                ? 'bg-gray-100 dark:bg-[#2f2f2f] text-gray-900 dark:text-gray-100 rounded-tr-sm' 
                : 'bg-transparent text-gray-900 dark:text-gray-100 pl-0' 
            }`}>
            <div className="prose dark:prose-invert prose-p:leading-relaxed prose-pre:p-0 prose-pre:bg-transparent max-w-full overflow-hidden break-words text-[15px]">
                {/* Render Markdown with enhanced Image handling and fixed Code Editor */}
                <ReactMarkdown
                    components={{
                        // Handle <pre> tags by just rendering children to avoid double wrapping with CodeBlock
                        pre: ({children}) => <>{children}</>,
                        // Custom Image Component with Zoom
                        img: ({node, ...props}) => (
                            <div className="my-2 relative group/image cursor-zoom-in inline-block" onClick={() => setZoomImage((props.src as string) || null)}>
                                <img 
                                    {...props} 
                                    className="max-w-full h-auto rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm transition-transform hover:scale-[1.01]" 
                                    style={{maxHeight: '400px', objectFit: 'contain'}} 
                                />
                                <div className="absolute inset-0 bg-black/0 group-hover/image:bg-black/10 transition-colors rounded-xl flex items-center justify-center opacity-0 group-hover/image:opacity-100 pointer-events-none">
                                    <Maximize2 className="text-white drop-shadow-md" size={24} />
                                </div>
                            </div>
                        ),
                        ol: ({node, ...props}) => <ol className="list-decimal pl-5 space-y-1" {...props} />,
                        ul: ({node, ...props}) => <ul className="list-disc pl-5 space-y-1" {...props} />,
                        blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-red-500 pl-4 italic text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-white/5 py-2 rounded-r" {...props} />,
                        code({node, className, children, ...props}) {
                            const match = /language-(\w+)/.exec(className || '')
                            // If no match but multi-line, treat as plain text block
                            const isMultiLine = String(children).includes('\n');
                            const isInline = !match && !isMultiLine;
                            
                            if (isInline) {
                                return <code className="bg-gray-200 dark:bg-gray-800 text-red-600 dark:text-red-400 rounded px-1.5 py-0.5 text-sm font-mono break-all" {...props}>{children}</code>;
                            }
                            return <CodeBlock language={match?.[1] || ''} value={String(children).replace(/\n$/, '')} />;
                        }
                    }}
                >
                    {message.content}
                </ReactMarkdown>
            </div>
            </div>

            {/* Actions */}
            <div className={`mt-1 flex ${isUser ? 'justify-end' : 'justify-start'} opacity-0 group-hover:opacity-100 transition-opacity`}>
                <button 
                    onClick={copyMessage}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1 rounded-md hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
                >
                    {msgCopied ? <Check size={14} /> : <Copy size={14} />}
                </button>
            </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default ChatMessage;