import { test } from '../../environment/test'
import * as api from '../../steps/api/api'
import * as ui from '../../steps/ui/index'
import { fileAction, resourcePage } from '../../environment/constants'

test.describe('Undo delete from notification toast', () => {
  test.beforeEach(async () => {
    await api.usersHaveBeenCreated({ stepUser: 'Admin', users: ['Alice'] })
    await ui.userLogsIn({ stepUser: 'Alice' })
  })

  test.afterEach(async () => {
    await ui.userLogsOut({ stepUser: 'Alice' })
  })

  test('restore deleted file by clicking Undo on the toast', async () => {
    await api.userHasCreatedFiles({
      stepUser: 'Alice',
      files: [{ pathToFile: 'undo-file.txt', content: 'restore me' }]
    })

    await ui.userNavigatesToPersonalSpacePage({ stepUser: 'Alice' })

    await ui.userDeletesResources({
      stepUser: 'Alice',
      actionType: fileAction.sideBarPanel,
      resources: [{ name: 'undo-file.txt' }],
      navigateBack: false
    })

    await ui.userUndoesDeleteFromToast({
      stepUser: 'Alice',
      resources: ['undo-file.txt']
    })

    await ui.userShouldSeeResources({
      listType: resourcePage.filesList,
      stepUser: 'Alice',
      resources: ['undo-file.txt']
    })

    await ui.userNavigatesToTrashbin({ stepUser: 'Alice' })
    await ui.userShouldNotSeeTheResources({
      listType: resourcePage.trashbin,
      stepUser: 'Alice',
      resources: ['undo-file.txt']
    })
  })

  test('restore deleted file and folder using Ctrl+Z / Cmd+Z while toast is visible', async () => {
    await api.userHasCreatedFolders({
      stepUser: 'Alice',
      folderNames: ['undo-folder']
    })
    await api.userHasCreatedFiles({
      stepUser: 'Alice',
      files: [{ pathToFile: 'undo-batch-file.txt', content: 'restore via shortcut' }]
    })

    await ui.userNavigatesToPersonalSpacePage({ stepUser: 'Alice' })

    // Action: batch-delete both resources at once (without reloading the page)
    await ui.userBatchDeletesResourcesWithoutReload({
      stepUser: 'Alice',
      resources: ['undo-folder', 'undo-batch-file.txt']
    })

    await ui.userUndoesDeleteWithKeyboardShortcut({
      stepUser: 'Alice',
      resources: ['undo-folder', 'undo-batch-file.txt']
    })

    await ui.userShouldSeeResources({
      listType: resourcePage.filesList,
      stepUser: 'Alice',
      resources: ['undo-folder', 'undo-batch-file.txt']
    })
  })
})
