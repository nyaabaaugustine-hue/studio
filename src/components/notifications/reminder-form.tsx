
'use client';
import { useActionState, useState, useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { tenants as allTenants, properties as allProperties, admin } from '@/lib/data';
import { generateReminderAction } from '@/app/actions/notification';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Bot, Clipboard, ClipboardCheck, Terminal } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

const initialState = {
  message: '',
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
       <Bot className="mr-2 h-4 w-4" />
      {pending ? 'Generating...' : 'Generate Reminder'}
    </Button>
  );
}

export function ReminderForm() {
  const { user } = useAuth();
  const [state, formAction] = useActionState(generateReminderAction, initialState);
  const [selectedTenantId, setSelectedTenantId] = useState('');
  const [copied, setCopied] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const tenants = user?.role === 'Landlord' 
    ? allTenants.filter(t => t.landlordId === user.id)
    : allTenants;

  const selectedTenant = tenants.find((t) => t.id === selectedTenantId);
  const selectedProperty = allProperties.find(
    (p) => p.id === selectedTenant?.propertyId
  );
  
  useEffect(() => {
    // Reset form state when tenant changes
    if (formRef.current) {
        formRef.current.reset();
        // Manually reset the reminder output
        if (state.reminder) {
          state.reminder = undefined; 
        }
    }
  }, [selectedTenantId, state]);

  const handleCopyToClipboard = () => {
    if (state.reminder) {
      navigator.clipboard.writeText(state.reminder);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const landlordName = user?.role === 'Landlord' ? user.name : user?.role === 'Admin' ? admin.name : '';

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <Card>
        <CardHeader>
          <CardTitle>Generate Rent Reminder</CardTitle>
          <CardDescription>
            Select a tenant to generate a personalized rent reminder using AI.
          </CardDescription>
        </CardHeader>
        <form action={formAction} ref={formRef}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="tenant">Tenant</Label>
              <Select
                name="tenantName"
                onValueChange={(value) => {
                  setSelectedTenantId(value || '');
                }}
                required
              >
                <SelectTrigger id="tenant">
                  <SelectValue placeholder="Select a tenant" />
                </SelectTrigger>
                <SelectContent>
                  {tenants.map((tenant) => (
                    <SelectItem key={tenant.id} value={tenant.id}>
                      {tenant.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {selectedProperty && (
                <>
                    <input type="hidden" name="propertyName" value={selectedProperty.address} />
                    <input type="hidden" name="rentAmount" value={selectedProperty.rent} />
                </>
            )}

            <div className="space-y-2">
              <Label htmlFor="propertyName">Property</Label>
              <Input
                id="propertyName"
                value={selectedProperty?.address || ''}
                readOnly
                placeholder="Property address will appear here"
                className="bg-muted/50"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                <Label htmlFor="rentAmountDisplay">Rent Amount</Label>
                <Input
                    id="rentAmountDisplay"
                    type="text"
                    value={selectedProperty ? `$${selectedProperty.rent}` : ''}
                    readOnly
                     placeholder="Rent amount"
                    className="bg-muted/50"
                />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="dueDate">Due Date</Label>
                    <Input id="dueDate" name="dueDate" type="date" required defaultValue={new Date().toISOString().split('T')[0]}/>
                </div>
            </div>
             <div className="space-y-2">
                <Label htmlFor="landlordName">Landlord Name</Label>
                <Input id="landlordName" name="landlordName" defaultValue={landlordName} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="paymentMethods">Payment Methods</Label>
              <Textarea
                id="paymentMethods"
                name="paymentMethods"
                placeholder="e.g., Bank transfer to account #12345, Online portal at..."
                required
                defaultValue="Online portal payment at www.rentease.com/pay."
              />
            </div>
          </CardContent>
          <CardFooter>
            <SubmitButton />
          </CardFooter>
        </form>
      </Card>
      <div className="space-y-4">
        {state.issues && (
            <Alert variant="destructive">
                <Terminal className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>
                   {state.issues.join(', ')}
                </AlertDescription>
            </Alert>
        )}
        <Card className="min-h-[300px] flex flex-col">
          <CardHeader>
            <CardTitle>Generated Message</CardTitle>
            <CardDescription>
              Review the AI-generated message below. Copy it to send to your tenant.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            {state.reminder ? (
              <div className="relative">
                <p className="text-sm whitespace-pre-wrap bg-muted p-4 rounded-md">
                    {state.reminder}
                </p>
                <Button variant="ghost" size="icon" className="absolute top-2 right-2" onClick={handleCopyToClipboard}>
                    {copied ? <ClipboardCheck className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />}
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <p>Your generated message will appear here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
