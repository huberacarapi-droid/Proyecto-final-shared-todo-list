import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';

import { Subscription } from 'rxjs';
import { Task } from './models/task';
import { TaskService } from './services/task';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.css'
})
export class App implements OnInit, OnDestroy {

  tasks: Task[] = [];

  newTask = '';

  isLoading = true;

  errorMessage = '';

  private taskSubscription?: Subscription;

  constructor(
    private readonly taskService: TaskService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  ngOnDestroy(): void {
    this.taskSubscription?.unsubscribe();
  }

  /**
   * Carga las tareas desde Firestore.
   * La información se actualiza en tiempo real.
   */
  private loadTasks(): void {

    console.log('1. Iniciando carga de tareas');

    this.isLoading = true;

    this.taskSubscription = this.taskService
      .getTasks()
      .subscribe({

        next: (tasks: Task[]) => {

          console.log(
            '2. Firestore respondió:',
            tasks
          );

          console.log(
            '3. Cantidad de tareas:',
            tasks.length
          );

          this.tasks = [...tasks];

          this.isLoading = false;

          console.log(
            '4. Estado de la aplicación:',
            {
              cantidad: this.tasks.length,
              isLoading: this.isLoading
            }
          );

          /*
           * Fuerza la actualización de la vista.
           */
          this.changeDetectorRef.detectChanges();
        },

        error: (error) => {

          console.error(
            'ERROR FIRESTORE:',
            error
          );

          this.errorMessage =
            'No fue posible cargar las tareas.';

          this.isLoading = false;

          this.changeDetectorRef.detectChanges();
        }

      });
  }

  /**
   * Agrega una nueva tarea.
   */
  async addTask(): Promise<void> {

    const description = this.newTask.trim();

    if (!description) {
      return;
    }

    try {

      this.errorMessage = '';

      await this.taskService.addTask(description);

      this.newTask = '';

    } catch (error) {

      console.error(
        'Error al agregar la tarea:',
        error
      );

      this.errorMessage =
        error instanceof Error
          ? error.message
          : 'No fue posible agregar la tarea.';
    }
  }

  /**
   * Cambia el estado de una tarea.
   */
  async toggleTask(task: Task): Promise<void> {
  if (!task.id) {
    return;
  }

  try {
    this.errorMessage = '';

    // Guardamos el estado anterior por si ocurre un error
    const previousState = task.completed;

    // Actualización inmediata de la interfaz
    task.completed = !task.completed;

    // Guardamos el nuevo estado en Firestore
    await this.taskService.updateTask(task);

  } catch (error) {

    console.error(
      'Error al actualizar la tarea:',
      error
    );

    // Si Firestore falla, restauramos el estado anterior
    task.completed = !task.completed;

    this.errorMessage =
      'No fue posible actualizar la tarea.';
  }
}

  /**
   * Elimina una tarea.
   */
  async deleteTask(task: Task): Promise<void> {

    if (!task.id) {
      return;
    }

    try {

      this.errorMessage = '';

      await this.taskService.deleteTask(task.id);

    } catch (error) {

      console.error(
        'Error al eliminar la tarea:',
        error
      );

      this.errorMessage =
        'No fue posible eliminar la tarea.';
    }
  }
}