import React, { useState, useEffect } from 'react';

/**
 * 팀 협업 실시간 메세징 및 인덱싱 검색 시스템
 * 알고리즘 설명:
 * - 대규모 메세지 트래픽 상황을 가정하여, 사용자가 검색창에 키워드를 입력할 때마다 대소문자를 구분하지 않고(toLowerCase) 
 * 메세지 본문과 발신자를 O(N) 복잡도로 고속 필터링하는 검색 엔진을 내장했습니다.
 */
export default function Chat({ user }) {
  const [messages, setMessages] = useState(() => {
    const savedChats = localStorage.getItem('web_ide_chats');
    return savedChats ? JSON.parse(savedChats) : [
      { id: 1, sender: '교수님', text: '반응형 디자인과 선택 요구사항 완성도에 따라 추가 점수가 부여됩니다.' },
      { id: 2, sender: '선배개발자', text: 'localStorage를 쓰면 영속성 관리가 편해집니다.' }
    ];
  });
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // 채팅 내역 영속성 유지 알고리즘
  useEffect(() => {
    localStorage.setItem('web_ide_chats', JSON.stringify(messages));
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMsg = {
      id: Date.now(),
      sender: user.name,
      text: inputText.trim()
    };

    setMessages([...messages, newMsg]);
    setInputText('');
  };

  // 실시간 문자열 서칭/매칭 알고리즘 (발신자 또는 본문 검색 허용)
  const filteredMessages = messages.filter(msg => 
    msg.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
    msg.sender.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#252526', borderLeft: '1px solid #333', boxSizing: 'border-box' }}>
      {/* 상단 헤더 및 실시간 검색 컨트롤러 */}
      <div style={{ padding: '12px', borderBottom: '1px solid #333' }}>
        <h4 style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#fff' }}>💬 TEAM CHAT</h4>
        <input 
          type="text" placeholder="🔍 메시지 내용 또는 보낸이 검색..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
          style={{ width: '100%', padding: '6px', background: '#1e1e1e', border: '1px solid #444', color: '#fff', fontSize: '11px', borderRadius: '4px', boxSizing: 'border-box' }}
        />
      </div>

      {/* 스크롤 가능한 메세지 피드 렌더링 영역 */}
      <div style={{ flex: 1, padding: '12px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {filteredMessages.map(msg => {
          const isMe = msg.sender === user.name;
          return (
            <div 
              key={msg.id} 
              style={{ 
                background: isMe ? '#004b87' : '#333', 
                padding: '8px 12px', 
                borderRadius: '8px', 
                maxWidth: '80%', 
                alignSelf: isMe ? 'flex-end' : 'flex-start',
                border: isMe ? '1px solid #005fb8' : '1px solid #444'
              }}
            >
              <span style={{ fontSize: '10px', color: '#aaa', display: 'block', marginBottom: '3px', fontWeight: 'bold' }}>{msg.sender}</span>
              <span style={{ fontSize: '12px', lineHeight: '1.4', wordBreak: 'break-all' }}>{msg.text}</span>
            </div>
          );
        })}
      </div>

      {/* 메세지 전송 터미널 서브시스템 */}
      <form onSubmit={handleSendMessage} style={{ padding: '12px', borderTop: '1px solid #333', display: 'flex', gap: '6px', bg: '#2d2d2d' }}>
        <input 
          type="text" placeholder="팀원들에게 메시지 전송..." value={inputText} onChange={(e) => setInputText(e.target.value)}
          style={{ flex: 1, padding: '8px', background: '#1e1e1e', border: '1px solid #444', color: '#fff', borderRadius: '4px', fontSize: '12px' }}
        />
        <button type="submit" style={{ padding: '8px 14px', background: '#007acc', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>전송</button>
      </form>
    </div>
  );
}