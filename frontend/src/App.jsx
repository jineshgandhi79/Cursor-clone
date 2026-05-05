import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Play, Code, FileText, Send, Copy, Loader2, FolderOpen, FileCode2 } from 'lucide-react';
import './index.css';

function App() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState({
    html: '',
    css: '',
    js: ''
  });
  const [activeTab, setActiveTab] = useState('html');
  const [showPreview, setShowPreview] = useState(false);
  const iframeRef = useRef(null);

  const generateApp = async () => {
    if (!prompt.trim()) return;
    
    setLoading(true);
    setShowPreview(false);
    
    try {
      const response = await axios.post('http://localhost:5000/generate', { prompt });
      setFiles({
        html: response.data.html || '',
        css: response.data.css || '',
        js: response.data.js || ''
      });
      setActiveTab('html');
    } catch (error) {
      console.error(error);
      alert('Error generating application. Check console or backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const combinedHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>${files.css}</style>
      </head>
      <body>
        ${files.html}
        <script>${files.js}<\/script>
      </body>
    </html>
  `;

  const copyCode = () => {
    navigator.clipboard.writeText(files[activeTab]);
  };

  const getLanguage = (tab) => {
    switch (tab) {
      case 'html': return 'html';
      case 'css': return 'css';
      case 'js': return 'javascript';
      default: return 'javascript';
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', flexDirection: 'column', backgroundColor: '#1e1e1e' }}>
      
      <div style={{ display: 'flex', padding: '12px 20px', backgroundColor: '#252526', borderBottom: '1px solid #333', alignItems: 'center', gap: '16px' }}>
        <div style={{ flex: 1, display: 'flex', gap: '10px' }}>
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && generateApp()}
            placeholder="Describe the web app you want to build..."
            style={{ flex: 1, padding: '10px 16px', borderRadius: '6px', border: '1px solid #3c3c3c', backgroundColor: '#3c3c3c', color: 'white', outline: 'none' }}
            disabled={loading}
          />
          <button
            onClick={generateApp}
            disabled={loading || !prompt.trim()}
            style={{ padding: '10px 20px', borderRadius: '6px', border: 'none', backgroundColor: '#0e639c', color: 'white', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            {loading ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : <Send size={18} />}
            Generate
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        
        <div style={{ width: '250px', backgroundColor: '#252526', borderRight: '1px solid #333', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '10px 16px', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', color: '#ccc', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <FolderOpen size={14} /> Explorer
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', padding: '8px' }}>
            {['html', 'css', 'js'].map((ext) => (
              <div
                key={ext}
                onClick={() => { setActiveTab(ext); setShowPreview(false); }}
                style={{
                  padding: '8px 12px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  backgroundColor: activeTab === ext && !showPreview ? '#37373d' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: activeTab === ext && !showPreview ? '#fff' : '#969696',
                  fontSize: '14px'
                }}
              >
                <FileCode2 size={16} color={ext === 'html' ? '#e34c26' : ext === 'css' ? '#264de4' : '#f1e05a'} />
                {ext === 'html' ? 'index.html' : ext === 'css' ? 'styles.css' : 'script.js'}
              </div>
            ))}
          </div>
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          
          {files.html || files.css || files.js ? (
            <>
              <div style={{ display: 'flex', backgroundColor: '#2d2d2d', padding: '0 16px', borderBottom: '1px solid #1e1e1e', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex' }}>
                  <button
                    onClick={() => setShowPreview(false)}
                    style={{ padding: '12px 16px', backgroundColor: !showPreview ? '#1e1e1e' : 'transparent', border: 'none', borderTop: !showPreview ? '2px solid #007acc' : '2px solid transparent', color: !showPreview ? 'white' : '#969696', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <Code size={16} /> Code
                  </button>
                  <button
                    onClick={() => setShowPreview(true)}
                    style={{ padding: '12px 16px', backgroundColor: showPreview ? '#1e1e1e' : 'transparent', border: 'none', borderTop: showPreview ? '2px solid #007acc' : '2px solid transparent', color: showPreview ? 'white' : '#969696', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <Play size={16} /> Preview
                  </button>
                </div>
                
                {!showPreview && (
                  <button onClick={copyCode} style={{ background: 'transparent', border: 'none', color: '#cccccc', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Copy size={16} /> Copy
                  </button>
                )}
              </div>

              <div style={{ flex: 1, overflow: 'auto', backgroundColor: '#1e1e1e' }}>
                {showPreview ? (
                  <div style={{ width: '100%', height: '100%', padding: '16px', backgroundColor: '#ffffff' }}>
                    <iframe
                      srcDoc={combinedHtml}
                      title="Preview"
                      style={{ width: '100%', height: '100%', border: 'none', backgroundColor: '#ffffff' }}
                      sandbox="allow-scripts"
                    />
                  </div>
                ) : (
                  <SyntaxHighlighter
                    language={getLanguage(activeTab)}
                    style={vscDarkPlus}
                    customStyle={{ margin: 0, padding: '24px', height: '100%', fontSize: '14px', borderRadius: 0 }}
                  >
                    {files[activeTab] || ""}
                  </SyntaxHighlighter>
                )}
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#666' }}>
              <FileText size={64} style={{ marginBottom: '16px', opacity: 0.5 }} />
              <h2>No App Generated</h2>
              <p>Enter a prompt above to generate your app.</p>
            </div>
          )}

        </div>
      </div>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default App;
