import React, { useState, useRef } from 'react';
import { Download, Sparkles, Link2, User, FileImage, FileText } from 'lucide-react';

export default function QRGenerator() {
  const [formData, setFormData] = useState({ url: '', name: '' });
  const [qrCode, setQrCode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const qrImageRef = useRef(null);

  const generateQR = async () => {
    setError('');
    
    if (!formData.url || !formData.name) {
      setError('Please fill in all fields');
      return;
    }

    if (!formData.url.startsWith('http://') && !formData.url.startsWith('https://')) {
      setError('URL must start with http:// or https://');
      return;
    }

    setLoading(true);

    try {
      // Generate QR code using API
      const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(formData.url)}&format=svg`;
      
      setQrCode({
        url: qrApiUrl,
        name: formData.name,
        targetUrl: formData.url
      });
    } catch (err) {
      setError('Failed to generate QR code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const downloadQR = async (format) => {
    setShowDownloadMenu(false);
    
    if (format === 'svg') {
      // Download as SVG
      const link = document.createElement('a');
      link.href = qrCode.url;
      link.download = `${qrCode.name.replace(/\s+/g, '_')}_qr_code.svg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else if (format === 'png') {
      // Convert to PNG
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = qrCode.url;
        
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = 800;
          canvas.height = 800;
          const ctx = canvas.getContext('2d');
          
          // White background
          ctx.fillStyle = 'white';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          
          // Draw QR code
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          
          // Download
          canvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${qrCode.name.replace(/\s+/g, '_')}_qr_code.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
          });
        };
      } catch (err) {
        console.error('Error converting to PNG:', err);
      }
    } else if (format === 'pdf') {
      // Convert to PDF
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = qrCode.url;
        
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const size = 600;
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          
          // White background
          ctx.fillStyle = 'white';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          
          // Draw QR code
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          
          // Create PDF-like structure
          const imgData = canvas.toDataURL('image/png');
          
          // Create a simple PDF-like HTML page
          const pdfWindow = window.open('', '_blank');
          pdfWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
              <title>${qrCode.name} - QR Code</title>
              <style>
                body {
                  margin: 0;
                  padding: 40px;
                  font-family: Arial, sans-serif;
                  display: flex;
                  flex-direction: column;
                  align-items: center;
                  justify-content: center;
                  min-height: 100vh;
                }
                h1 {
                  color: #333;
                  margin-bottom: 10px;
                }
                p {
                  color: #666;
                  margin-bottom: 30px;
                  word-break: break-all;
                }
                img {
                  max-width: 500px;
                  border: 2px solid #ddd;
                  padding: 20px;
                  background: white;
                }
              </style>
            </head>
            <body>
              <h1>${qrCode.name}</h1>
              <p>${qrCode.targetUrl}</p>
              <img src="${imgData}" alt="QR Code" />
            </body>
            </html>
          `);
          pdfWindow.document.close();
          
          // Trigger print dialog for PDF save
          setTimeout(() => {
            pdfWindow.print();
          }, 250);
        };
      } catch (err) {
        console.error('Error creating PDF:', err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex items-center justify-center p-4">
      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="relative w-full max-w-5xl">
        <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
          <div className="p-8 md:p-12">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-400 to-blue-400 rounded-2xl mb-4 shadow-lg">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
                QR Code Generator
              </h1>
              <p className="text-purple-200 text-lg">
                Create stunning QR codes in seconds
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Form Section */}
              <div className="space-y-6">
                <div className="space-y-6">
                  <div>
                    <label className="flex items-center gap-2 text-white font-medium mb-2">
                      <Link2 className="w-5 h-5" />
                      Target URL
                    </label>
                    <input
                      type="text"
                      value={formData.url}
                      onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                      placeholder="https://example.com"
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-white font-medium mb-2">
                      <User className="w-5 h-5" />
                      QR Code Name
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="My Awesome QR Code"
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all"
                    />
                  </div>

                  {error && (
                    <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-bold rounded-xl shadow-lg transform transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Generating...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <Sparkles className="w-5 h-5" />
                        Generate QR Code
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* QR Display Section */}
              <div className="flex flex-col items-center justify-center">
                {qrCode ? (
                  <div className="w-full">
                    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
                      <div className="bg-white rounded-xl p-6 mb-4 shadow-inner">
                        <img
                          src={qrCode.url}
                          alt="Generated QR Code"
                          className="w-full h-auto"
                        />
                      </div>
                      <h3 className="text-white font-bold text-xl mb-2 text-center">
                        {qrCode.name}
                      </h3>
                      <p className="text-purple-200 text-sm mb-4 text-center break-all">
                        {qrCode.targetUrl}
                      </p>
                      <button
                        onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                        className="w-full py-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 relative"
                      >
                        <Download className="w-5 h-5" />
                        Download QR Code
                      </button>
                      
                      {showDownloadMenu && (
                        <div className="mt-2 space-y-2 animate-in fade-in slide-in-from-top-2">
                          <button
                            onClick={() => downloadQR('png')}
                            className="w-full py-3 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-xl border border-white/30 transition-all flex items-center justify-center gap-2"
                          >
                            <FileImage className="w-5 h-5" />
                            Download as PNG
                          </button>
                          <button
                            onClick={() => downloadQR('pdf')}
                            className="w-full py-3 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-xl border border-white/30 transition-all flex items-center justify-center gap-2"
                          >
                            <FileText className="w-5 h-5" />
                            Download as PDF
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-32 h-32 mx-auto mb-4 rounded-2xl bg-white/5 border-2 border-dashed border-white/20 flex items-center justify-center">
                        <Sparkles className="w-12 h-12 text-white/40" />
                      </div>
                      <p className="text-purple-200 text-lg">
                        Your QR code will appear here
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-white/5 backdrop-blur-sm px-8 py-4 border-t border-white/10">
            <p className="text-center text-purple-200 text-sm">
              Generate unlimited QR codes for free • No registration required
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}