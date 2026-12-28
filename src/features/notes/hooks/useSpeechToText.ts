import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export interface UseSpeechToTextOptions {
  onFinalTranscript: (text: string) => void;
  lang?: string;
}

export function useSpeechToText({ onFinalTranscript, lang }: UseSpeechToTextOptions) {
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const onFinalRef = useRef(onFinalTranscript);

  useEffect(() => {
    onFinalRef.current = onFinalTranscript;
  }, [onFinalTranscript]);

  const isSupported = typeof window !== 'undefined' && getSpeechRecognitionConstructor() !== null;

  const stop = useCallback(() => {
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    setIsListening(false);
    setInterimText('');
    if (rec) {
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.stop();
      } catch {
        // Ignore if already stopped
      }
    }
  }, []);

  const start = useCallback(() => {
    const SpeechRec = getSpeechRecognitionConstructor();
    if (!SpeechRec) {
      toast.error('Voice typing is not supported in this browser. Try Chrome, Edge, or Safari.');
      return;
    }

    stop();

    try {
      const rec = new SpeechRec();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = lang || navigator.language || 'en-IN';

      rec.onresult = (event) => {
        let finalChunk = '';
        let interimChunk = '';

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          if (!result) continue;
          const transcript = result[0]?.transcript ?? '';
          if (!transcript) continue;
          if (result.isFinal) {
            finalChunk += transcript;
          } else {
            interimChunk += transcript;
          }
        }

        if (finalChunk.trim()) {
          onFinalRef.current(finalChunk.trim());
        }
        setInterimText(interimChunk.trim());
      };

      rec.onerror = (event) => {
        const code = event.error ?? '';
        if (code === 'aborted') return;
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          toast.error('Microphone permission denied. Allow mic access in your browser settings.');
        } else if (code === 'audio-capture') {
          toast.error('No microphone detected on this device.');
        } else if (code === 'no-speech') {
          toast.info('No speech detected. Try speaking closer to the mic.');
        } else if (code === 'network') {
          toast.error('Network error during voice typing.');
        } else {
          toast.error('Voice typing stopped unexpectedly.');
        }
        stop();
      };

      rec.onend = () => {
        recognitionRef.current = null;
        setIsListening(false);
        setInterimText('');
      };

      recognitionRef.current = rec;
      rec.start();
      setIsListening(true);
    } catch {
      toast.error('Could not start microphone. Please try again.');
      stop();
    }
  }, [lang, stop]);

  const toggle = useCallback(() => {
    if (isListening) {
      stop();
    } else {
      start();
    }
  }, [isListening, start, stop]);

  useEffect(() => {
    return () => {
      const rec = recognitionRef.current;
      recognitionRef.current = null;
      if (rec) {
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        try {
          rec.abort();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  return {
    isSupported,
    isListening,
    interimText,
    start,
    stop,
    toggle,
  };
}
