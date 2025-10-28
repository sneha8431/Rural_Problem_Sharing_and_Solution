import { useEffect } from 'react';

const TawkToChat = () => {
  useEffect(() => {
    const scriptId = 'tawk-chat-script';

    if (document.getElementById(scriptId)) return;

    const script = document.createElement('script');
    script.id = scriptId;
    script.async = true;
    script.src = 'https://embed.tawk.to/687f26cd871976191e900734/1j0oav552';
    script.charset = 'UTF-8';
    script.setAttribute('crossorigin', '*');

    document.body.appendChild(script);

    return () => {
      const existing = document.getElementById(scriptId);
      if (existing) {
        existing.remove();
      }
    };
  }, []);

  return null;
};

export default TawkToChat;
