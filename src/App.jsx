import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import Login from './components/Login';
import FileTree from './components/FileTree';
import Chat from './components/Chat';

/**
 * Web IDE 통합 마스터 제어 어플리케이션]
 * 아키텍처/구조 설명: 
 * - 단방향 데이터 흐름(Unidirectional Data Flow)을 엄격하게 유지하며 인증 상태와 현재 활성화된 파일 코드를 최상위 계층에서 오케스트레이션합니다.
 * - 고정된 크기의 사이드바와 유연하게 늘어나는 메인 에디터를 표준 구조로 배치했습니다.
 * - 메인 에디터 영역에 유연한 크기를 부여함으로써, 윈도우 창 크기가 줄어들 때 Monaco 에디터 내부의 
 * 가용 너비 계산 알고리즘이 깨지지 않고 레이아웃이 유기적으로 동기화되도록 설계했습니다.
 */
export default function App() {
  const [user, setUser] = useState(null); // 유저 인증 상태 관리 State
  const [currentFile, setCurrentFile] = useState({
    name: 'App.jsx',
    content: '// 가상 파일 시스템이 성공적으로 마운트되었습니다.\nfunction greet() {\n  console.log("Welcome to Hyeonjun Web IDE!");\n}\ngreet();'
  });

  // 1. 유저 인증 예외 처리 (로그인이 안 되어 있으면 보안 및 자원 관리 측면에서 다른 컴포넌트를 마운트하지 않고 무조건 로그인 창 표시)
  if (!user) {
    return <Login onLoginSuccess={(userData) => setUser(userData)} />;
  }

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', backgroundColor: '#1e1e1e', color: '#fff', overflow: 'hidden' }}>
      
      {/* =========================================================================
        1. 좌측 사이드바: 가상 파일 탐색기 파트 (EXPLORER)
        - 역할: 가상 배열 상태 데이터 기반 파일 트리 구조를 렌더링하고, 파일 선택 이벤트를 부모에게 전파합니다.
        ========================================================================= 
      */}
      <div style={{ width: '240px' }}>
        <FileTree onSelectFile={(file) => setCurrentFile(file)} />
      </div>

      {/* =========================================================================
        2. 중앙 메인 레이아웃: 에디터 툴바 & Monaco Editor 코어
        - 역할: flex 구조를 통해 좌측/우측 패널 영역이 남긴 나머지 여백을 유연하게 채우며 코드를 편집합니다.
        ========================================================================= 
      */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* 상단 툴바 네비게이션 */}
        <div style={{ height: '40px', background: '#2d2d2d', display: 'flex', alignItems: 'center', paddingLeft: '20px', borderBottom: '1px solid #252526', fontSize: '12px', fontFamily: 'monospace', color: '#aaa' }}>
          📌 Active: {currentFile.name}
        </div>
        {/* Monaco 에디터 영역 */}
        <div style={{ flex: 1 }}>
          <Editor
            height="100%"
            theme="vs-dark"
            language="javascript"
            value={currentFile.content}
            // 에디터 내부 코드가 변경될 때마다 최상위 버퍼 데이터를 실시간 갱신하는 알고리즘
            onChange={(newValue) => setCurrentFile({ ...currentFile, content: newValue || '' })}
            options={{ 
              fontSize: 14, 
              minimap: { enabled: false }, // 화면 가독성과 효율성을 위해 미니맵 제거
              wordWrap: 'on',             // 창 크기 축소 시 자동 줄바꿈 활성화
              automaticLayout: true       // 부모 div 리사이즈 추적에 따른 에디터 자동 갱신 알고리즘 활성화
            }}
          />
        </div>
      </div>

      {/* =========================================================================
        3. 우측 사이드바: 팀 협업 실시간 채팅 및 정보 검색창 (TEAM CHAT)
        - 역할: 실시간 문자열 서칭/매칭 알고리즘을 통해 팀원들간의 소통 피드를 렌더링합니다.
        ========================================================================= 
      */}
      <div style={{ width: '280px' }}>
        <Chat user={user} />
      </div>

    </div>
  );
}