import React from 'react'
import EventCard from './EventCard'

const EventList = ({ events, onDeleteEvent, onJoinEvent, myEvents = [] }) => {
  if (!events || events.length === 0) {
    return (
      <div className="empty-state">
        <h3>No events found</h3>
        <p>There are no events scheduled at the moment.</p>
      </div>
    )
  }

  return (
    <div className="event-list">
      {events.map(event => (
          <EventCard 
          key={event.event_id} 
          event={event} 
          onDelete={onDeleteEvent}
          onJoin={onJoinEvent}
            hasJoined={myEvents.some(myEvent => myEvent.event_id === event.event_id)}
        />
      ))}
    </div>
  )
}

export default EventList