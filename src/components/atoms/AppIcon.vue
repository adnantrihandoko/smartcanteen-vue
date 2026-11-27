<script setup>
import {
  Activity, AlertCircle, ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, Banknote,
  BarChart3, Bell, BellOff, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight,
  CircleHelp, ClipboardList, Clock3, Coffee, CreditCard, FileText, Filter, Flame,
  History, House, Info, LayoutDashboard, Menu, Minus, MoreHorizontal, Package, Monitor, Globe,
  Plus, QrCode, ReceiptText, Search, Settings, ShoppingBag, ShoppingCart, SlidersHorizontal,
  Store, Trash2, Utensils, Wallet, X, CircleUserRound, LogOut,
  UserRound, CalendarDays, MapPin, Phone, MessageCircle, CircleCheck, CircleX,
  LoaderCircle, PackageCheck, CookingPot, HandCoins, Sparkles, Heart, BookOpen,
  CheckCheck, Circle, ChevronUp, CircleDollarSign, ListChecks, Eye,
  EyeOff,
  Pencil,
  ShieldCheck,
  XCircle,
} from '@lucide/vue'

const props = defineProps({ name: { type: String, default: 'Circle' }, size: { type: [Number, String], default: 20 }, strokeWidth: { type: Number, default: 2 }, })
const iconMap = {  Eye,
  EyeOff,
  Pencil,
  ShieldCheck,
  XCircle,
  Activity, AlertCircle, ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, Banknote,
  BarChart3, Bell, BellOff, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight,
  CircleHelp, ClipboardList, Clock3, Coffee, CreditCard, FileText, Filter, Flame,
  History, House, Info, LayoutDashboard, Menu, Minus, MoreHorizontal, Package, Monitor, Globe,
  Plus, QrCode, ReceiptText, Search, Settings, ShoppingBag, ShoppingCart, SlidersHorizontal,
  Store, Trash2, Utensils, Wallet, X, CircleUserRound, LogOut,
  UserRound, CalendarDays, MapPin, Phone, MessageCircle, CircleCheck, CircleX,
  LoaderCircle, PackageCheck, CookingPot, HandCoins, Sparkles, Heart, BookOpen,
  CheckCheck, Circle, ChevronUp, CircleDollarSign, ListChecks,
  ChartNoAxesCombined: BarChart3,
}
</script>

<template>
  <component :is="iconMap[name] || Circle" :size="size" :stroke-width="strokeWidth" aria-hidden="true" />
</template>
