'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { updateChatModel } from '@/app/actions';
import { useTransition } from 'react';
import { useToast } from '@/hooks/use-toast';

interface ModelSelectorProps {
  models: string[];
  defaultModel: string;
  chatId: string;
}

export function ModelSelector({ models, defaultModel, chatId }: ModelSelectorProps) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleModelChange = (modelName: string) => {
    startTransition(async () => {
      try {
        await updateChatModel(chatId, modelName);
        toast({
          title: "Model Updated",
          description: `The model for this chat has been set to ${modelName}.`,
        });
      } catch (error) {
        toast({
          variant: 'destructive',
          title: "Update Failed",
          description: "Could not update the chat model.",
        });
      }
    });
  };

  return (
    <Select defaultValue={defaultModel} onValueChange={handleModelChange} disabled={isPending}>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Select a model" />
      </SelectTrigger>
      <SelectContent>
        {models.length > 0 ? (
          models.map(model => (
            <SelectItem key={model} value={model}>
              {model}
            </SelectItem>
          ))
        ) : (
          <SelectItem value="no-model" disabled>No models found</SelectItem>
        )}
      </SelectContent>
    </Select>
  );
}
