"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getReveal } from "@/lib/apiClient";

type RevealMatchCardProps = {
  token: string;
  personName: string;
};

export function RevealMatchCard({ token, personName }: RevealMatchCardProps) {
  const [matchName, setMatchName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setIsLoading(true);
    setError(null);

    const result = await getReveal(token);

    if (!result.ok) {
      setError(result.error);
      setIsLoading(false);
      return;
    }

    if (result.data.reveal.kind !== "revealed") {
      setError("Não foi possível carregar seu amigo secreto agora.");
      setIsLoading(false);
      return;
    }

    setMatchName(result.data.reveal.matchName);
    setIsLoading(false);
  };

  if (!matchName) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Confirmar visualização</CardTitle>
          <CardDescription>
            Você tem certeza que deseja saber o amigo secreto de {personName}?
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button
            className="w-full sm:w-auto"
            onClick={handleConfirm}
            disabled={isLoading}
          >
            {isLoading ? "Carregando..." : "Sim, quero ver"}
          </Button>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Olá, {personName}</CardTitle>
        <CardDescription>
          Guarde este nome só para você. Boa sorte na escolha do presente!
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-center text-3xl font-semibold tracking-tight">
          {matchName}
        </p>
      </CardContent>
    </Card>
  );
}
