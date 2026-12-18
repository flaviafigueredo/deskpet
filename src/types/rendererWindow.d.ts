// Só o tsconfig do renderer inclui este arquivo, porque window.deskPet existe apenas na página.

interface Window {
  deskPet: DeskPetBridge;
}
