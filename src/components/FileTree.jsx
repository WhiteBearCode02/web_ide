import React, { useState, useEffect } from 'react';

/**
 * 가상 파일 시스템(Virtual File System) 및 영속성(Persistence) 컴포넌트
 * 알고리즘 설명:
 * - 새로고침 시 데이터가 초기화되는 것을 방지하기 위해 브라우저의 `localStorage` API를 연동했습니다.
 * - 컴포넌트가 마운트될 때(useEffect) 로컬 저장소에서 파일 트리 구조를 읽어오고, 변경될 때마다 동기화합니다.
 * - [수정 사항]: export default 지시어를 선언부에 명시하여 상위 App.jsx의 정적 임포트 스케줄러와 호환성을 맞추었습니다.
 */
export default function FileTree({ onSelectFile }) {
  // 초기 상태를 로컬 스토리지에서 먼저 추론하여 가져옵니다.
  const [files, setFiles] = useState(() => {
    const savedFiles = localStorage.getItem('web_ide_vfs');
    return savedFiles ? JSON.parse(savedFiles) : [
      { id: 1, name: 'App.jsx', type: 'file', content: '// App.jsx 코드를 수정해보세요!' },
      { id: 2, name: 'index.css', type: 'file', content: '/* index.css 스타일 시트 */' }
    ];
  });
  const [newItemName, setNewItemName] = useState('');

  // 파일 데이터가 변경될 때마다 로컬 스토리지에 스냅샷을 저장하는 이펙트 알고리즘
  useEffect(() => {
    localStorage.setItem('web_ide_vfs', JSON.stringify(files));
  }, [files]);

  // 새 파일 생성 비즈니스 로직
  const handleCreateFile = () => {
    if (!newItemName.trim()) return;
    
    // 중복 파일명 예외 처리 알고리즘
    if (files.some(file => file.name === newItemName.trim())) {
      alert('이미 존재하는 파일 이름입니다.');
      return;
    }

    const newFile = {
      id: Date.now(), // 타임스탬프를 활용한 고유 ID 생성 알고리즘
      name: newItemName.trim(),
      type: 'file',
      content: `// ${newItemName} 파일이 성공적으로 생성되었습니다.\n`
    };

    setFiles([...files, newFile]);
    setNewItemName('');
  };

  return (
    <div style={{ padding: '15px', background: '#252526', height: '100%', borderRight: '1px solid #333', boxSizing: 'border-box' }}>
      <h4 style={{ margin: '0 0 12px 0', fontSize: '13px', letterSpacing: '1px', color: '#fff' }}>📁 EXPLORER (VFS)</h4>
      
      {/* 동적 파일 제어 인풋 및 컨트롤러 */}
      <div style={{ display: 'flex', gap: '5px', marginBottom: '15px' }}>
        <input 
          type="text" placeholder="file.js" value={newItemName} onChange={(e) => setNewItemName(e.target.value)}
          style={{ flex: 1, padding: '5px', background: '#1e1e1e', border: '1px solid #444', color: '#fff', fontSize: '12px', borderRadius: '3px' }}
        />
        <button onClick={handleCreateFile} style={{ padding: '5px 10px', background: '#007acc', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>+ Add</button>
      </div>

      {/* 가상 디렉토리 리스트 뷰 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {files.map(file => (
          <div 
            key={file.id} 
            onClick={() => onSelectFile(file)}
            style={{ padding: '6px 8px', cursor: 'pointer', background: '#2a2d2e', borderRadius: '4px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', transition: '0.2s' }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#37373d'}
            onMouseLeave={(e) => e.currentTarget.style.background = '#2a2d2e'}
          >
            <span style={{ color: '#e0a842' }}>📄</span> {file.name}
          </div>
        ))}
      </div>
    </div>
  );
}