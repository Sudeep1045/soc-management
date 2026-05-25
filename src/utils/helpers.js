import { formatDistanceToNow, format } from 'date-fns'

export const severityLabel = {
  critical: 'CRITICAL',
  high:     'HIGH',
  medium:   'MEDIUM',
  low:      'LOW',
  info:     'INFO',
}

export const statusLabel = {
  open:        'Open',
  in_progress: 'In Progress',
  resolved:    'Resolved',
  closed:      'Closed',
}

export const categoryLabel = {
  malware:             'Malware',
  phishing:            'Phishing',
  unauthorized_access: 'Unauthorized Access',
  ddos:                'DDoS',
  data_breach:         'Data Breach',
  insider_threat:      'Insider Threat',
  vulnerability:       'Vulnerability',
  other:               'Other',
}

export const severityBadgeClass = {
  critical: 'badge-critical',
  high:     'badge-high',
  medium:   'badge-medium',
  low:      'badge-low',
  info:     'badge-info',
}

export const statusBadgeClass = {
  open:        'status-open',
  in_progress: 'status-in_progress',
  resolved:    'status-resolved',
  closed:      'status-closed',
}

export const severityDotColor = {
  critical: 'bg-red-500',
  high:     'bg-orange-500',
  medium:   'bg-yellow-500',
  low:      'bg-green-500',
  info:     'bg-blue-500',
}

export function timeAgo(date) {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

export function formatDate(date) {
  return format(new Date(date), 'MMM dd, yyyy HH:mm')
}

export function getRoleColor(role) {
  const map = {
    admin:          'text-soc-red',
    team_lead:      'text-soc-orange',
    senior_analyst: 'text-soc-yellow',
    analyst:        'text-soc-accent',
  }
  return map[role] ?? 'text-soc-text'
}
