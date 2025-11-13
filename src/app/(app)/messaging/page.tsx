import {
  messages,
  tenants,
  landlord,
} from '@/lib/data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Search } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

export default function MessagingPage() {
  const conversations = Array.from(new Set(messages.map(m => m.senderId === landlord.id ? m.receiverId : m.senderId)))
    .map(tenantId => tenants.find(t => t.id === tenantId))
    .filter(Boolean);

  const selectedConversation = conversations[0];
  const selectedChatMessages = messages.filter(
    (m) => [m.senderId, m.receiverId].includes(selectedConversation?.id as string)
  );

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      <div className="flex-1 grid grid-cols-1 md:grid-cols-[300px_1fr] lg:grid-cols-[350px_1fr] gap-4">
        <div className="flex flex-col border-r">
          <div className="p-4">
            <h1 className="text-2xl font-bold font-headline">Messaging</h1>
            <div className="relative mt-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search conversations..." className="pl-10" />
            </div>
          </div>
          <Separator />
          <div className="flex-1 overflow-y-auto">
            {conversations.map((tenant) => (
              tenant && (
                <div key={tenant.id} className={`p-4 flex items-center gap-3 cursor-pointer hover:bg-muted/50 ${tenant.id === selectedConversation?.id ? 'bg-muted' : ''}`}>
                  <Avatar>
                    <AvatarImage src={tenant.avatarUrl} alt={tenant.name} />
                    <AvatarFallback>{tenant.name.slice(0, 2)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-semibold">{tenant.name}</p>
                    <p className="text-sm text-muted-foreground truncate">
                      {messages.filter(m => [m.senderId, m.receiverId].includes(tenant.id)).pop()?.text}
                    </p>
                  </div>
                </div>
              )
            ))}
          </div>
        </div>

        <div className="flex flex-col h-full">
            <div className="p-4 border-b flex items-center gap-3">
                 <Avatar>
                    <AvatarImage src={selectedConversation?.avatarUrl} alt={selectedConversation?.name} />
                    <AvatarFallback>{selectedConversation?.name.slice(0, 2)}</AvatarFallback>
                  </Avatar>
                   <p className="font-semibold">{selectedConversation?.name}</p>
            </div>
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {selectedChatMessages.map((message) => (
              <div
                key={message.id}
                className={`flex items-end gap-2 ${
                  message.senderId === landlord.id ? 'justify-end' : 'justify-start'
                }`}
              >
                {message.senderId !== landlord.id && (
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={tenants.find(t => t.id === message.senderId)?.avatarUrl} />
                    <AvatarFallback>{tenants.find(t => t.id === message.senderId)?.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={`max-w-xs lg:max-w-md rounded-lg px-4 py-2 ${
                    message.senderId === landlord.id
                      ? 'bg-primary/90 text-primary-foreground'
                      : 'bg-muted'
                  }`}
                >
                  <p>{message.text}</p>
                   <p className={`text-xs mt-1 ${
                    message.senderId === landlord.id ? 'text-primary-foreground/70' : 'text-muted-foreground'
                   }`}>
                    {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                 {message.senderId === landlord.id && (
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={landlord.avatarUrl} />
                    <AvatarFallback>{landlord.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
          </div>

          <div className="p-4 border-t">
            <div className="relative">
              <Input
                placeholder="Type your message..."
                className="pr-12"
              />
              <Button size="icon" variant="ghost" className="absolute right-1 top-1/2 -translate-y-1/2">
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
