import Accordion from '@/components/ui/Accordion'
import Card from '@/components/ui/Card'

const FAQ = [
  {
    id: 'data',
    title: 'Is the data in NEXORA real?',
    content:
      'It comes from DummyJSON, a free demo API. Creating, editing and deleting work in the UI but the server never saves them, so a reload brings the original data back.',
  },
  {
    id: 'roles',
    title: 'What can each role do?',
    content:
      'Admins manage users and everything else. Managers can edit products, delete customers and update orders. Users can view everything but change nothing. The server must enforce this too: hiding a button is not security.',
  },
  {
    id: 'session',
    title: 'Why didn’t I get logged out when my token expired?',
    content:
      'When a request gets a 401, NEXORA quietly asks for a new access token with the refresh token and repeats the request. You only see the login page if the refresh fails.',
  },
  {
    id: 'shortcuts',
    title: 'Are there keyboard shortcuts?',
    content:
      'Press Tab on any page to reveal “Skip to content”. In the search box, use the arrow keys and Enter. Tabs, menus and dialogs all work with the keyboard; Escape closes them.',
  },
]

export default function HelpFaq() {
  return (
    <Card>
      <Card.Header>
        <Card.Title as="h2">Help and FAQ</Card.Title>
      </Card.Header>
      <Card.Content>
        <Accordion items={FAQ} />
      </Card.Content>
    </Card>
  )
}
