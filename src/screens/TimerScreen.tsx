import { useAudioPlayer, type AudioPlayer } from 'expo-audio';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Text } from 'react-native';

import { InlineMessage, LoadingLabel, Screen } from '@/components/Screen';
import { SignOutButton } from '@/components/SignOutButton';
import { SegmentedControl } from '@/components/controls';
import { SoundPicker, TimerFace } from '@/components/timer';
import {
    MEDITATION_SECONDS,
    POMODORO_BREAK_SECONDS,
    POMODORO_CYCLES,
    POMODORO_FOCUS_SECONDS,
    type Sound,
    type TimerType,
} from '@/lib/helpers/domain';
import { useSession } from '@/lib/helpers/session/SessionProvider';
import { useTheme } from '@/lib/helpers/theme/ThemeProvider';
import { apiRequest } from '@/lib/api';
import { SOUND_ASSETS } from '@/lib/sounds';

type Phase = 'focus' | 'break';

function setPlayback(player: AudioPlayer, loop: boolean, volume: number) {
  player.loop = loop;
  player.volume = volume;
}

type Clock = {
  mode: TimerType;
  phase: Phase;
  cycle: number;
  seconds: number;
  soundId: string | null;
  startedAt: string;
};

export function TimerScreen() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const initialMode: TimerType =
    params.mode === 'meditacion' ? 'meditacion' : 'pomodoro';
  const { profile, getToken } = useSession();
  const { colors } = useTheme();
  const [mode, setMode] = useState<TimerType>(initialMode);
  const [sounds, setSounds] = useState<Sound[]>([]);
  const [sound, setSound] = useState<Sound | null>(null);
  const [seconds, setSeconds] = useState(
    initialMode === 'pomodoro' ? POMODORO_FOCUS_SECONDS : MEDITATION_SECONDS,
  );
  const [phase, setPhase] = useState<Phase>('focus');
  const [cycle, setCycle] = useState(1);
  const [running, setRunning] = useState(true);
  const [breath, setBreath] = useState<'Inhala' | 'Exhala'>('Inhala');
  const breathTicks = useRef(0);
  const [volume, setVolume] = useState(0.6);
  const [error, setError] = useState<string | null>(null);
  const savedRef = useRef(false);
  const clock = useRef<Clock>({
    mode: initialMode,
    phase: 'focus',
    cycle: 1,
    seconds:
      initialMode === 'pomodoro' ? POMODORO_FOCUS_SECONDS : MEDITATION_SECONDS,
    soundId: null,
    startedAt: new Date().toISOString(),
  });
  const player = useAudioPlayer(SOUND_ASSETS.lluvia);

  useEffect(() => {
    setPlayback(player, true, volume);
    player.play();
    return () => {
      player.pause();
    };
  }, [player, volume]);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const token = await getToken();
        const data = await apiRequest<{ sounds: Sound[] }>(
          '/api/sounds',
          token,
        );
        if (!active) return;
        setSounds(data.sounds);
        const category = mode === 'pomodoro' ? 'concentracion' : 'relajante';
        const first =
          data.sounds.find((item) => item.category === category) ??
          data.sounds[0] ??
          null;
        setSound(first);
        clock.current.soundId = first?.id ?? null;
        if (first && SOUND_ASSETS[first.assetKey])
          player.replace(SOUND_ASSETS[first.assetKey]);
      } catch (cause: unknown) {
        if (active)
          setError(
            cause instanceof Error ? cause.message : 'Preparando el sonido…',
          );
      }
    })();
    return () => {
      active = false;
    };
  }, [getToken, mode, player]);

  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => {
      const current = clock.current;
      breathTicks.current += 1;
      if (current.mode === 'meditacion' && breathTicks.current % 4 === 0) {
        setBreath((value) => (value === 'Inhala' ? 'Exhala' : 'Inhala'));
      }
      if (current.seconds > 1) {
        current.seconds -= 1;
        setSeconds(current.seconds);
        return;
      }
      if (current.mode === 'meditacion') {
        current.seconds = 0;
        setSeconds(0);
        if (!savedRef.current) {
          savedRef.current = true;
          setRunning(false);
          void persistSession(MEDITATION_SECONDS);
        }
        return;
      }
      if (current.phase === 'focus' && current.cycle < POMODORO_CYCLES) {
        current.phase = 'break';
        current.seconds = POMODORO_BREAK_SECONDS;
        setPhase('break');
        setSeconds(POMODORO_BREAK_SECONDS);
        return;
      }
      if (current.phase === 'break') {
        current.phase = 'focus';
        current.cycle += 1;
        current.seconds = POMODORO_FOCUS_SECONDS;
        setPhase('focus');
        setCycle(current.cycle);
        setSeconds(POMODORO_FOCUS_SECONDS);
        return;
      }
      current.seconds = 0;
      setSeconds(0);
      if (!savedRef.current) {
        savedRef.current = true;
        setRunning(false);
        void persistSession(
          POMODORO_CYCLES * (POMODORO_FOCUS_SECONDS + POMODORO_BREAK_SECONDS),
        );
      }
    }, 1000);
    return () => clearInterval(timer);

    async function persistSession(duration: number) {
      try {
        const token = await getToken();
        const snapshot = clock.current;
        await apiRequest('/api/timer-sessions', token, {
          method: 'POST',
          body: JSON.stringify({
            type: snapshot.mode,
            soundId: snapshot.soundId,
            duration,
            startedAt: snapshot.startedAt,
            endedAt: new Date().toISOString(),
          }),
        });
      } catch (cause: unknown) {
        setError(
          cause instanceof Error
            ? cause.message
            : 'No se pudo guardar la sesión.',
        );
      }
    }
  }, [running, getToken]);

  const switchMode = (next: TimerType) => {
    const nextSeconds =
      next === 'pomodoro' ? POMODORO_FOCUS_SECONDS : MEDITATION_SECONDS;
    const started = new Date().toISOString();
    setMode(next);
    setPhase('focus');
    setCycle(1);
    setSeconds(nextSeconds);
    setRunning(true);
    setBreath('Inhala');
    breathTicks.current = 0;
    savedRef.current = false;
    const category = next === 'pomodoro' ? 'concentracion' : 'relajante';
    const nextSound = sounds.find((item) => item.category === category) ?? null;
    setSound(nextSound);
    clock.current = {
      mode: next,
      phase: 'focus',
      cycle: 1,
      seconds: nextSeconds,
      soundId: nextSound?.id ?? null,
      startedAt: started,
    };
    if (nextSound && SOUND_ASSETS[nextSound.assetKey])
      player.replace(SOUND_ASSETS[nextSound.assetKey]);
  };

  if (!profile) return <LoadingLabel label="Preparando el sonido…" />;
  const visibleSounds = sounds.filter(
    (item) =>
      item.category === (mode === 'pomodoro' ? 'concentracion' : 'relajante'),
  );
  const caption =
    mode === 'meditacion'
      ? breath
      : phase === 'focus'
        ? `Enfoque · ${cycle}/${POMODORO_CYCLES}`
        : 'Pausa';

  return (
    <Screen scroll>
      <Text style={{ color: colors.text, fontSize: 26, fontWeight: '700' }}>
        {mode === 'pomodoro'
          ? `¡A enfocarse, ${profile.fullName}!`
          : `Respira, ${profile.fullName}`}
      </Text>
      <SegmentedControl
        value={mode}
        onChange={switchMode}
        options={[
          { value: 'pomodoro', label: 'Pomodoro' },
          { value: 'meditacion', label: 'Meditación' },
        ]}
      />
      <TimerFace
        seconds={seconds}
        caption={caption}
        running={running}
        onPause={() => setRunning((current) => !current)}
        onReset={() => switchMode(mode)}
      />
      <SoundPicker
        sounds={visibleSounds}
        selectedId={sound?.id ?? null}
        volume={volume}
        onSelect={(next) => {
          setSound(next);
          if (SOUND_ASSETS[next.assetKey])
            player.replace(SOUND_ASSETS[next.assetKey]);
          player.play();
        }}
        onVolume={setVolume}
      />
      <InlineMessage message={error} />
      <SignOutButton />
    </Screen>
  );
}
