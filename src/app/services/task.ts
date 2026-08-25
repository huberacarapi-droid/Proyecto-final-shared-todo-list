import { Injectable, inject } from '@angular/core';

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

  private readonly firestore = inject(Firestore);

  private readonly collectionName = 'tareas';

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
      {
        idField: 'id'
      }
    ) as Observable<Task[]>;
  }

  /**
   * Crea una nueva tarea.
   */
  async addTask(
    description: string
  ): Promise<DocumentReference> {

    const cleanedDescription = description.trim();

    if (!cleanedDescription) {
      throw new Error(
        'La descripción de la tarea es obligatoria.'
      );
    }

    const tasksCollection = collection(
      this.firestore,
      this.collectionName
    );

    const newTask: Omit<Task, 'id'> = {
      description: cleanedDescription,
      completed: false
    };

    return addDoc(
      tasksCollection,
      newTask
    );
  }

  /**
   * Actualiza una tarea.
   */
  async updateTask(
    task: Task
  ): Promise<void> {

    if (!task.id) {
      throw new Error(
        'No se puede actualizar una tarea sin ID.'
      );
    }

    const taskReference = doc(
      this.firestore,
      this.collectionName,
      task.id
    );

    await updateDoc(
      taskReference,
      {
        description: task.description.trim(),
        completed: task.completed
      }
    );
  }

  /**
   * Cambia el estado de una tarea.
   */
  async toggleTask(
    task: Task
  ): Promise<void> {

    if (!task.id) {
      throw new Error(
        'No se puede actualizar una tarea sin ID.'
      );
    }

    const taskReference = doc(
      this.firestore,
      this.collectionName,
      task.id
    );

    await updateDoc(
      taskReference,
      {
        completed: !task.completed
      }
    );
  }

  /**
   * Elimina una tarea.
   */
  async deleteTask(
    taskId: string
  ): Promise<void> {

    if (!taskId) {
      throw new Error(
        'El ID de la tarea es obligatorio.'
      );
    }

    const taskReference = doc(
      this.firestore,
      this.collectionName,
      taskId
    );

    await deleteDoc(taskReference);
  }
}