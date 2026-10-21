using Core.Application.Abstractions;
using Core.Application.Common;
using Core.Application.Localization;
using AwesomeAssertions;
using NSubstitute;
using LookupFixture.Application.Commands;
using LookupFixture.Domain.Entities;
using LookupFixture.Domain.Interfaces;
using LookupFixture.Application.Abstractions;

namespace LookupFixture.Application.Tests.Commands;

using Entity = LookupFixture.Domain.Entities.Asset;

public sealed class UpdateAssetCommandHandlerTests
{
    private readonly IAssetRepository _repository = Substitute.For<IAssetRepository>();
    private readonly IIdEncryptionService _idEncryption = Substitute.For<IIdEncryptionService>();
    private readonly ILookupFixtureUnitOfWork _unitOfWork = Substitute.For<ILookupFixtureUnitOfWork>();
    private readonly ILocalizer _l = Substitute.For<ILocalizer>();
    private readonly UpdateAssetCommandHandler _handler;

    public UpdateAssetCommandHandlerTests()
    {
        _handler = new UpdateAssetCommandHandler(_repository, _idEncryption, _unitOfWork, _l);
    }

    [Fact]
    public async Task Handle_ShouldReturnSuccess_WhenEntityIsUpdatedSuccessfully()
    {
        // Arrange
        var command = new UpdateAssetCommand("encrypted-id", "Updated Name", "Updated Description", true);
        var decryptedGuid = Guid.NewGuid();
        var existingEntity = new Entity { Id = decryptedGuid, Name = "Old Name" };

        _idEncryption.TryDecrypt(command.Id).Returns(decryptedGuid);
        _repository.GetByIdAsync(decryptedGuid, Arg.Any<CancellationToken>()).Returns(existingEntity);
        _repository.NameExistsAsync(command.Name, decryptedGuid, Arg.Any<CancellationToken>()).Returns(false);

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        result.IsSuccess.Should().BeTrue();
        existingEntity.Name.Should().Be(command.Name);
        existingEntity.Description.Should().Be(command.Description);
        existingEntity.IsActive.Should().Be(command.IsActive);

        await _unitOfWork.Received(1).SaveChangesAsync(Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_ShouldReturnNotFound_WhenIdIsInvalid()
    {
        // Arrange
        var command = new UpdateAssetCommand("invalid-id", "Updated Name", "Updated Description", true);
        _idEncryption.TryDecrypt(command.Id).Returns((Guid?)null);

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        result.IsSuccess.Should().BeFalse();
        result.Error.Code.Should().Be(ErrorCodes.InvalidId);

        await _unitOfWork.DidNotReceive().SaveChangesAsync(Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_ShouldReturnNotFound_WhenEntityDoesNotExist()
    {
        // Arrange
        var command = new UpdateAssetCommand("encrypted-id", "Updated Name", "Updated Description", true);
        var decryptedGuid = Guid.NewGuid();

        _idEncryption.TryDecrypt(command.Id).Returns(decryptedGuid);
        _repository.GetByIdAsync(decryptedGuid, Arg.Any<CancellationToken>()).Returns((Entity?)null);
        _l.NotFound(Arg.Any<string>()).Returns("Not found");

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        result.IsSuccess.Should().BeFalse();
        result.Error.Code.Should().Be(ErrorCodes.NotFound);

        await _unitOfWork.DidNotReceive().SaveChangesAsync(Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_ShouldReturnConflict_WhenNameAlreadyExists()
    {
        // Arrange
        var command = new UpdateAssetCommand("encrypted-id", "Duplicate Name", "Updated Description", true);
        var decryptedGuid = Guid.NewGuid();
        var existingEntity = new Entity { Id = decryptedGuid, Name = "Old Name" };

        _idEncryption.TryDecrypt(command.Id).Returns(decryptedGuid);
        _repository.GetByIdAsync(decryptedGuid, Arg.Any<CancellationToken>()).Returns(existingEntity);
        _repository.NameExistsAsync(command.Name, decryptedGuid, Arg.Any<CancellationToken>()).Returns(true);
        _l.AlreadyExists(Arg.Any<string>()).Returns("Already exists");

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        result.IsSuccess.Should().BeFalse();
        result.Error.Code.Should().Be(ErrorCodes.AlreadyExists);

        await _unitOfWork.DidNotReceive().SaveChangesAsync(Arg.Any<CancellationToken>());
    }
}
