import type { SecurityChannels, SecurityState } from './types.js';

export interface SecurityEvaluation {
  state: SecurityState;
  triggers: string[];
  triggerCode: string;
  title: string;
  message: string;
}

export const DEFAULT_SECURITY_CHANNELS: SecurityChannels = {
  acousticHfDb: 36,
  grinderMatchScore: 2,
  acousticSpectrum: [18, 16, 14, 12, 10, 9, 8, 7],
  vibrationG: 0.04,
  tiltDeg: 0.2,
  hydraulicShock: false,
  cableLoopClosed: true,
  cableResistanceOhm: 0.4,
  doorTamperOpen: false,
  batterySocPct: 92,
  supplyVoltageV: 500,
  rssiDbm: -56,
  networkType: '4G_LTE'
};

/**
 * Evaluates anti-theft and hardware health sensor channels to classify
 * station state into NORMAL, WARNING (pre-alert), or ALARM.
 */
export function evaluateSecurityTelemetry(
  input: Partial<SecurityChannels>
): SecurityEvaluation {
  const s: SecurityChannels = {
    ...DEFAULT_SECURITY_CHANNELS,
    ...input,
    acousticSpectrum:
      Array.isArray(input.acousticSpectrum) && input.acousticSpectrum.length > 0
        ? input.acousticSpectrum
        : DEFAULT_SECURITY_CHANNELS.acousticSpectrum
  };

  const alarmTriggers: string[] = [];
  if (s.cableLoopClosed === false) alarmTriggers.push('CABLE_LOOP_OPEN');
  if (s.hydraulicShock === true) alarmTriggers.push('HYDRAULIC_CUTTER_SHOCK');
  if (s.doorTamperOpen === true) alarmTriggers.push('DOOR_TAMPER_BREACH');
  if (s.grinderMatchScore >= 75 && s.vibrationG >= 1.2) {
    alarmTriggers.push('ANGLE_GRINDER_CUTTING');
  } else if (s.grinderMatchScore >= 88) {
    alarmTriggers.push('GRINDER_HF_SIGNATURE');
  }
  if (s.vibrationG >= 2.4) alarmTriggers.push('SEVERE_IMPACT_VIBRATION');

  if (alarmTriggers.length > 0) {
    return {
      state: 'ALARM',
      triggers: alarmTriggers,
      triggerCode: alarmTriggers[0],
      title: `Anti-Theft ALARM (${alarmTriggers.join(', ')})`,
      message: `Confirmed tamper/attack signature detected: acoustic ${s.acousticHfDb.toFixed(1)} dB, grinder match ${s.grinderMatchScore.toFixed(0)}%, vibration ${s.vibrationG.toFixed(2)} G, cable loop ${s.cableLoopClosed ? 'CLOSED' : 'BROKEN'}.`
    };
  }

  const warningTriggers: string[] = [];
  if (s.acousticHfDb >= 72) warningTriggers.push('HIGH_FREQ_ACOUSTIC_SPIKE');
  if (s.grinderMatchScore >= 40) warningTriggers.push('SUSPICIOUS_HF_SPECTRUM');
  if (s.vibrationG >= 0.65) warningTriggers.push('ELEVATED_VIBRATION');
  if (s.tiltDeg >= 4.0) warningTriggers.push('ENCLOSURE_TILT_SHIFT');
  if (s.batterySocPct <= 15) warningTriggers.push('LOW_BACKUP_BATTERY');

  if (warningTriggers.length > 0) {
    return {
      state: 'WARNING',
      triggers: warningTriggers,
      triggerCode: warningTriggers[0],
      title: `Pre-Alert WARNING (${warningTriggers.join(', ')})`,
      message: `Suspicious pre-alert telemetry: HF noise ${s.acousticHfDb.toFixed(1)} dB, grinder match ${s.grinderMatchScore.toFixed(0)}%, vibration ${s.vibrationG.toFixed(2)} G, tilt ${s.tiltDeg.toFixed(1)}°, battery ${s.batterySocPct.toFixed(0)}%.`
    };
  }

  return {
    state: 'NORMAL',
    triggers: [],
    triggerCode: 'NOMINAL',
    title: 'All sensors nominal',
    message: 'Continuity loop closed, acoustic & vibration signatures within baseline.'
  };
}
