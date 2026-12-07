import { isWaterRole, isActiveLast20Mins } from '../usersData'

export default function UserCard({ user, onOpenDetail, onQuickTestAlert }) {
  const isWater = isWaterRole(user.selectedRole)
  const activeNow = isActiveLast20Mins(user.lastActivity)

  return (
    <div
      className="uc-card"
      onClick={() => onOpenDetail(user)}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && onOpenDetail(user)}
    >
      <div className="uc-top">
        <div className="uc-avatar-wrap">
          <img src={user.avatar} alt={user.firstName} className="uc-avatar" />
          <span className={`uc-status-dot ${activeNow ? 'uc-dot-on' : 'uc-dot-off'}`} title={activeNow ? 'Active in last 20 min' : 'Standby'} />
        </div>
        <div className="uc-identity">
          <div className="uc-name">{user.firstName} {user.lastName}</div>
          <div className="uc-org">{user.organization}</div>
          <div className="uc-pills">
            <span className={`uc-role-pill uc-role-${user.selectedRole.toLowerCase()}`}>{user.selectedRole}</span>
            <span className={`uc-dept-pill ${isWater ? 'uc-dept-water' : 'uc-dept-tech'}`}>
              {isWater ? 'Water Ops' : 'Tech & Gov'}
            </span>
          </div>
        </div>
      </div>

      <div className="uc-contact">
        <div className="uc-contact-row">
          <span className="uc-contact-lbl">Mobile</span>
          <span className="uc-contact-val">{user.phoneNumber || '—'}</span>
        </div>
        <div className="uc-contact-row">
          <span className="uc-contact-lbl">Email</span>
          <span className="uc-contact-val uc-email">{user.email}</span>
        </div>
      </div>

      <div className="uc-relays">
        <span className="uc-relay-lbl">Alert relays:</span>
        <span className={`uc-relay ${(user.alarmMessagesText || user.nodeMessagesText) ? 'on' : 'off'}`}>SMS</span>
        <span className={`uc-relay ${(user.alarmMessagesEmail || user.nodeMessagesEmail) ? 'on' : 'off'}`}>Email</span>
        <span className={`uc-relay ${(user.alarmMessagesScreen || user.nodeMessagesScreen) ? 'on' : 'off'}`}>Screen</span>
      </div>

      <div className="uc-footer">
        <span className={`uc-activity ${activeNow ? 'uc-active' : ''}`}>
          {activeNow ? 'Active now' : 'Standby'}
        </span>
        <button
          type="button"
          className="uc-ping-btn"
          onClick={e => { e.stopPropagation(); onQuickTestAlert(user) }}
          title="Send test alert ping"
        >
          Ping
        </button>
        <span className="uc-manage">Manage →</span>
      </div>
    </div>
  )
}
