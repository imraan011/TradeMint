import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { Button } from '@astryxdesign/core/Button';
import { TextInput } from '@astryxdesign/core/TextInput';
import { getToken } from '../api';

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [log, setLog] = useState([]);
  const [waiting, setWaiting] = useState(false);
  const socket = useRef(null);
  const end = useRef(null);

  useEffect(() => {
    if (!open) return;
    const s = io('/', { auth: { token: getToken() } });
    const push = (from, body) => {
      setWaiting(false);
      setLog((l) => [...l, { from, body }]);
    };
    s.on('message', (m) => push('buddy', m));
    s.on('error', (e) => push('buddy', e.message));
    s.on('connect_error', () =>
      push('buddy', 'The assistant is not reachable right now.')
    );
    socket.current = s;
    return () => s.disconnect();
  }, [open]);

  useEffect(() => end.current?.scrollIntoView({ block: 'nearest' }), [log]);

  const send = () => {
    if (!text.trim()) return;
    socket.current.emit('message', text);
    setLog((l) => [...l, { from: 'you', body: text }]);
    setText('');
    setWaiting(true);
  };

  return (
    <div className="chat">
      {open && (
        <div
          className="chat-panel stock"
          role="dialog"
          aria-label="Shopping assistant"
        >
          <div className="chat-log" aria-live="polite">
            {log.length === 0 && (
              <p className="note">
                Ask me to find a product or add it to your cart.
              </p>
            )}
            {log.map((m, i) => (
              <p key={i} className={`bubble bubble--${m.from}`}>
                {m.body}
              </p>
            ))}
            {waiting && <p className="note">Thinking</p>}
            <div ref={end} />
          </div>
          <div className="chat-form">
            <TextInput
              label="Message"
              isLabelHidden
              value={text}
              onChange={setText}
              onEnter={send}
              placeholder="Ask the assistant"
            />
            <Button variant="primary" label="Send" onClick={send} />
          </div>
        </div>
      )}
      <Button
        variant="primary"
        label={open ? 'Close assistant' : 'Ask the assistant'}
        onClick={() => setOpen(!open)}
      />
    </div>
  );
}
