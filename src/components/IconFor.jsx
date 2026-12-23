import { Wind, Droplets, Sun, CloudRain, ThermometerSun, Snowflake, ShieldCheck, Stethoscope, Home, School, Clock, AlertTriangle, Glasses, Users, HeartPulse, Umbrella, Activity, GraduationCap, Briefcase, Store, HardHat, User, Building2, Hospital, ShoppingBag, Dumbbell, MapPin, Circle } from 'lucide-react'
const ICONS = { Wind, Droplets, Sun, CloudRain, ThermometerSun, Snowflake, ShieldCheck, Stethoscope, Home, School, Clock, AlertTriangle, Glasses, Users, HeartPulse, Umbrella, Activity, GraduationCap, Briefcase, Store, HardHat, User, Building2, Hospital, ShoppingBag, Dumbbell, MapPin }
export default function IconFor({ name, className = 'w-4 h-4' }) {
  const Cmp = ICONS[name] || Circle
  return <Cmp className={className} strokeWidth={2} />
}
