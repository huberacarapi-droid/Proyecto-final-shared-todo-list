import { Injectable } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  DocumentReference
} from '@angular/fire/firestore';

import { Observable } from 'rxjs';


import { Task } from '../models/task';

@Injectable({
  providedIn: 'root'
})

export class TaskService {

  private readonly collectionName = 'tareas';

  constructor(
    private readonly firestore: Firestore
  ) {}

  /**
   * Obtiene todas las tareas en tiempo real.
   */
  getTasks(): Observable<Task[]> {
    const tasksCollection = collection(
      this.firestore,
      this.collectionName
    );

    return collectionData(
      tasksCollection,
      { idField: 'id' }
    ) as Observable<Task[]>;
  }

  /**
   * Crea una nueva tarea.
   */
  async addTask(description: string): Promise<DocumentReference> {
    const cleanedDescription = description.trim();

    if (!cleanedDescription) {
      throw new Error('La descripción de la tarea es obligatoria.');
    }

    const tasksCollection = collection(
      this.firestore,
      this.collectionName
    );

    const newTask: Omit<Task, 'id'> = {
      description: cleanedDescription,
      completed: false
    };

    return await addDoc(tasksCollection, newTask);
  }

  /**
   * Actualiza una tarea existente.
   */
  async updateTask(task: Task): Promise<void> {
    if (!task.id) {
      throw new Error('No se puede actualizar una tarea sin ID.');
    }

    const taskReference = doc(
      this.firestore,
      this.collectionName,
      task.id
    );

    await updateDoc(taskReference, {
      description: task.description.trim(),
      completed: task.completed
    });
  }

  /**
   * Cambia únicamente el estado de completado.
   */
  async toggleTask(task: Task): Promise<void> {
    if (!task.id) {
      throw new Error('No se puede actualizar una tarea sin ID.');
    }

    const taskReference = doc(
      this.firestore,
      this.collectionName,
      task.id
    );

    await updateDoc(taskReference, {
      completed: !task.completed
    });
  }

  /**
   * Elimina una tarea.
   */
  async deleteTask(taskId: string): Promise<void> {
    if (!taskId) {
      throw new Error('El ID de la tarea es obligatorio.');
    }

    const taskReference = doc(
      this.firestore,
      this.collectionName,
      taskId
    );

    await deleteDoc(taskReference);
  }
}

/*export class TaskService {

  constructor(private firestore: Firestore) {}

  // Obtener todas las tareas en tiempo real
  getTasks(): Observable<Task[]> {
    const tasksRef = collection(this.firestore, 'tareas');

    return collectionData(
      tasksRef,
      { idField: 'id' }
    ) as Observable<Task[]>;
  }

  // Añadir una nueva tarea
  addTask(description: string): Promise<any> {
    const tasksRef = collection(this.firestore, 'tareas');

    return addDoc(tasksRef, {
      description: description,
      completed: false
    });
  }

  // Actualizar el estado de una tarea
  updateTask(task: Task): Promise<void> {
    if (!task.id) {
      return Promise.reject('Task ID is required');
    }

    const taskDocRef = doc(
      this.firestore,
      `tareas/${task.id}`
    );

    return updateDoc(taskDocRef, {
      completed: task.completed
    });
  }

  // Eliminar una tarea
  deleteTask(taskId: string): Promise<void> {
    const taskDocRef = doc(
      this.firestore,
      `tareas/${taskId}`
    );

    return deleteDoc(taskDocRef);
  }
}*/